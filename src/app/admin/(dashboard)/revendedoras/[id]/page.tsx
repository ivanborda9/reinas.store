import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate, ORDER_STATUS_LABELS, OrderStatus } from "@/lib/format";
import {
  buildCostMap,
  buildResellerStats,
  buildRewardProgress,
  argentinaWeekKey,
  argentinaWeekRangeFromKey,
} from "@/lib/reports";

import { CopyLink } from "@/components/CopyLink";
import { LEVEL_LABELS, parseLevel } from "@/lib/levels";
import { ensureResellerLinks } from "@/lib/resellerLinks";
import { accessLink, getSiteUrl, storeLink } from "@/lib/siteUrl";
import { regenerateAccess } from "../actions";
import { formatResellerNumber } from "@/lib/resellerNumber";

export const dynamic = "force-dynamic";

export default async function ResellerDetailPage({ params }: { params: { id: string } }) {
  await ensureResellerLinks();
  const reseller = await prisma.reseller.findUnique({ where: { id: params.id } });
  if (!reseller) notFound();

  const siteUrl = getSiteUrl();
  const shopUrl = storeLink(siteUrl, reseller.storeSlug);
  const details: [string, string | null][] = [
    ["Usuario", reseller.username],
    ["DNI", reseller.dni],
    ["Fecha de nacimiento", reseller.birthDate?.split("-").reverse().join("/") ?? null],
    ["Email", reseller.email],
    [
      "Dirección",
      reseller.address &&
        `${reseller.address}, ${reseller.city}, ${reseller.province} (CP ${reseller.postalCode})`,
    ],
    ["CBU / alias", reseller.payoutAccount],
    ["Titular de la cuenta", reseller.payoutHolder],
  ];

  const currentWeekKey = argentinaWeekKey(new Date());

  const [orders, products, schedules] = await Promise.all([
    prisma.order.findMany({
      where: { resellerId: reseller.id },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({ select: { id: true, costPrice: true } }),
    prisma.rewardSchedule.findMany({
      where: { weekKey: currentWeekKey, rewardTier: { active: true } },
      include: { rewardTier: true },
    }),
  ]);

  const costMap = buildCostMap(products);
  const stats = buildResellerStats(reseller, orders, costMap);

  const { start: weekStart, end: weekEnd } = argentinaWeekRangeFromKey(currentWeekKey);
  const currentWeekTotal = orders
    .filter((o) => o.status !== "CANCELADO" && o.createdAt >= weekStart && o.createdAt < weekEnd)
    .reduce((sum, o) => sum + o.total, 0);
  const rewardProgress = buildRewardProgress(
    currentWeekTotal,
    schedules.map((s) => s.rewardTier)
  );

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{reseller.name}</h1>
          <p className="text-sm text-gray-500">
            N° {formatResellerNumber(reseller.number)} · {LEVEL_LABELS[parseLevel(reseller.level)]} · Código <span className="font-mono text-brand-700">{reseller.code}</span>
            {reseller.city && ` · ${reseller.city}`}
            {reseller.phone && ` · ${reseller.phone}`}
          </p>
        </div>
        <Link
          href={`/admin/revendedoras/${reseller.id}/editar`}
          className="rounded-lg border border-brand-600 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
        >
          Editar
        </Link>
      </div>

      <div className="mb-8 grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="mb-3 font-bold text-gray-900">Datos</h2>
          <dl className="flex flex-col gap-2 text-sm">
            {details.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="flex-shrink-0 text-gray-600">{label}</dt>
                <dd className="min-w-0 break-words text-right font-medium text-gray-900">
                  {value || "Sin cargar"}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="flex flex-col gap-5 rounded-xl border border-gray-200 bg-white p-5">
          {shopUrl && (
            <div>
              <h2 className="mb-2 font-bold text-gray-900">Link de su tienda</h2>
              <CopyLink url={shopUrl} />
            </div>
          )}
          <div>
            <h2 className="mb-2 font-bold text-gray-900">Acceso a su panel</h2>
            {reseller.accessToken ? (
              <>
                <CopyLink url={accessLink(siteUrl, reseller.accessToken)} />
                <p className="mt-2 text-xs text-gray-600">
                  Es personal y sirve una sola vez. Mandáselo solo a ella.
                </p>
              </>
            ) : (
              <form action={regenerateAccess.bind(null, reseller.id)}>
                <p className="mb-2 text-sm text-gray-600">
                  Ya creó su acceso. Si se olvidó la contraseña, generá un link para que ponga otra.
                </p>
                <button
                  type="submit"
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Generar link nuevo
                </button>
              </form>
            )}
          </div>
        </section>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard label="Ventas" value={String(stats.salesCount)} />
        <StatCard label="Monto vendido" value={formatPrice(stats.totalSales)} />
        <StatCard label="Ganancia generada" value={formatPrice(stats.netProfitGenerated)} highlight />
      </div>

      {rewardProgress.length > 0 && (
        <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="mb-1 font-bold text-gray-900">Premios de esta semana</h2>
          <p className="mb-3 text-xs text-gray-500">
            Lleva comprado {formatPrice(currentWeekTotal)} esta semana (lunes a domingo)
          </p>
          <ul className="flex flex-col gap-4">
            {rewardProgress.map((tier) => (
              <li key={tier.id}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-900">{tier.title}</span>
                  {tier.achieved ? (
                    <span className="font-semibold text-green-600">Cumplido</span>
                  ) : (
                    <span className="text-gray-500">
                      Faltan {formatPrice(tier.remaining)} de {formatPrice(tier.targetAmount)}
                    </span>
                  )}
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full ${tier.achieved ? "bg-green-500" : "bg-brand-500"}`}
                    style={{ width: `${tier.progressPercent}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-3 font-bold text-gray-900">Artículos vendidos</h2>
        {stats.products.length === 0 ? (
          <p className="text-sm text-gray-500">Todavía no vendió ningún artículo.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-gray-500">
              <tr>
                <th className="pb-2">Producto</th>
                <th className="pb-2">Cantidad</th>
                <th className="pb-2">Monto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stats.products.map((p, i) => (
                <tr key={i}>
                  <td className="py-1.5 font-medium text-gray-900">{p.name}</td>
                  <td className="py-1.5">{p.quantity}</td>
                  <td className="py-1.5">{formatPrice(p.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-3 font-bold text-gray-900">Pedidos</h2>
        {orders.length === 0 ? (
          <p className="text-sm text-gray-500">Todavía no tiene pedidos.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-gray-100 text-sm">
            {orders.map((o) => (
              <li key={o.id} className="flex items-center justify-between py-2">
                <div>
                  <Link
                    href={`/admin/pedidos/${o.id}`}
                    className="font-medium text-gray-900 hover:text-brand-700 hover:underline"
                  >
                    Pedido #{o.id.slice(-6).toUpperCase()}
                  </Link>
                  <p className="text-gray-500">{formatDate(o.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatPrice(o.total)}</p>
                  <p className="text-xs text-gray-500">
                    {ORDER_STATUS_LABELS[o.status as OrderStatus] ?? o.status}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        highlight ? "border-brand-200 bg-brand-50" : "border-gray-200 bg-white"
      }`}
    >
      <p className={`text-xs uppercase tracking-wide ${highlight ? "text-brand-700" : "text-gray-500"}`}>
        {label}
      </p>
      <p className={`mt-1 text-xl font-bold ${highlight ? "text-brand-700" : "text-gray-900"}`}>
        {value}
      </p>
    </div>
  );
}
