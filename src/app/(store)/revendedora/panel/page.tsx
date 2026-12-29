import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CopyLink } from "@/components/CopyLink";
import { getCurrentReseller } from "@/lib/resellerSession";
import { isCollectable, summarizeCommissions } from "@/lib/commissions";
import {
  formatPrice,
  formatDate,
  formatVariantLabel,
  LINK_SALE_STATUS_LABELS,
  OrderStatus,
} from "@/lib/format";
import { formatPercent, LEVEL_LABELS, levelPercent, parseLevel } from "@/lib/levels";
import { buildRewardProgress, argentinaWeekKey, argentinaWeekRangeFromKey } from "@/lib/reports";
import { ensureResellerLinks } from "@/lib/resellerLinks";
import { getSiteSettings } from "@/lib/settings";
import { getSiteUrl, storeLink } from "@/lib/siteUrl";
import { logoutReseller } from "../actions";

export const dynamic = "force-dynamic";

const STATUS_STYLES: Record<string, string> = {
  PENDIENTE: "bg-yellow-100 text-yellow-800",
  CONFIRMADO: "bg-blue-100 text-blue-800",
  ENVIADO: "bg-purple-100 text-purple-800",
  ENTREGADO: "bg-green-100 text-green-800",
  CANCELADO: "bg-gray-100 text-gray-700",
};

function formatWeekLabel(key: string): string {
  const { start } = argentinaWeekRangeFromKey(key);
  const end = new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000);
  const fmt = (d: Date) => `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  return `Semana del ${fmt(start)} al ${fmt(end)}`;
}

export default async function RevendedoraPanelPage({
  searchParams,
}: {
  searchParams: { guardado?: string };
}) {
  await ensureResellerLinks();
  const reseller = await getCurrentReseller();
  if (!reseller) redirect("/revendedora/login");
  if (!reseller.dni) redirect("/revendedora/datos");

  const currentWeekKey = argentinaWeekKey(new Date());

  const [orders, schedules, payouts, settings] = await Promise.all([
    prisma.order.findMany({
      where: { resellerId: reseller.id },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.rewardSchedule.findMany({
      where: { weekKey: currentWeekKey, rewardTier: { active: true } },
      include: { rewardTier: true },
    }),
    prisma.commissionPayout.findMany({
      where: { resellerId: reseller.id },
      include: { _count: { select: { orders: true } } },
      orderBy: { createdAt: "desc" },
    }),
    getSiteSettings(),
  ]);

  const sales = orders.filter((o) => o.viaLink);
  const oldPurchases = orders.filter((o) => !o.viaLink);
  const { earned, toCollect, unconfirmed } = summarizeCommissions(sales);
  const collected = payouts.reduce((sum, p) => sum + p.amount, 0);

  const percent = levelPercent(settings, reseller.level);
  const shopUrl = storeLink(getSiteUrl(), reseller.storeSlug);

  const { start: weekStart, end: weekEnd } = argentinaWeekRangeFromKey(currentWeekKey);
  const currentWeekTotal = orders
    .filter((o) => o.status !== "CANCELADO" && o.createdAt >= weekStart && o.createdAt < weekEnd)
    .reduce((sum, o) => sum + o.total, 0);
  const rewardProgress = buildRewardProgress(
    currentWeekTotal,
    schedules.map((s) => s.rewardTier)
  );

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-5 rounded-3xl bg-brand-700 p-6 text-white shadow-[0_10px_30px_-10px_rgb(var(--brand-700)/0.55)]">
        <div className="flex items-start justify-between gap-4">
          <h1 className="min-w-0 break-words font-display text-3xl font-bold italic">
            Hola, {reseller.name.split(" ")[0]}
          </h1>
          <form action={logoutReseller}>
            <button type="submit" className="-mr-2 -mt-1 px-2 py-2 text-sm font-medium text-white hover:underline">
              Salir
            </button>
          </form>
        </div>
        <p className="mt-1">
          Nivel {LEVEL_LABELS[parseLevel(reseller.level)]}
          {percent !== null && ` · ${formatPercent(percent)} de comisión`}
        </p>
        <p className="mt-6 text-sm">Tenés para cobrar</p>
        <p className="text-4xl font-bold tabular-nums">{formatPrice(toCollect)}</p>
      </header>

      {searchParams.guardado && (
        <p role="status" className="mb-6 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-900">
          Tus datos quedaron guardados.
        </p>
      )}

      <section className="mb-6 rounded-2xl border border-brand-100 bg-white p-5">
        <h2 className="font-display text-xl font-bold italic text-brand-900">El link de tu tienda</h2>
        {!reseller.active || !shopUrl ? (
          <p className="mt-1 text-sm text-gray-700">
            Tu cuenta está pendiente de aprobación. Cuando la activemos, acá vas a tener tu link.
          </p>
        ) : (
          <>
            <p className="mb-3 mt-1 text-sm text-gray-600">
              {settings.prelaunchMode
                ? "Este va a ser tu link. La tienda todavía no abrió: te avisamos cuándo empezar a compartirlo."
                : "Compartilo con tus clientas: todo lo que compren desde ahí queda a tu nombre."}
            </p>
            <CopyLink
              brand
              url={shopUrl}
              label="Copiar mi link"
              shareText={
                settings.prelaunchMode ? undefined : `¡Hola! Mirá el catálogo de ${settings.storeName} y comprá desde mi tienda:`
              }
            />
          </>
        )}
        <Link
          href="/revendedora/catalogo"
          className="mt-2 block rounded-full border border-brand-400 bg-white px-4 py-3 text-center text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
        >
          Ver cuánto gano con cada artículo
        </Link>
      </section>

      <section className="mb-6 rounded-2xl border border-brand-100 bg-white p-5">
        <h2 className="mb-3 font-display text-xl font-bold italic text-brand-900">Tus comisiones</h2>
        <dl className="flex flex-col gap-2 text-sm">
          <Amount label="En ventas sin confirmar la entrega" value={unconfirmed} />
          <Amount label="Ganadas en total" value={earned} />
          <Amount label="Ya cobradas" value={collected} />
        </dl>
        <div className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-brand-50 px-4 py-3 text-sm">
          <div className="min-w-0">
            <p className="text-gray-600">Las depositamos en</p>
            <p className="break-all font-semibold text-gray-900">
              {reseller.payoutAccount ?? "Falta cargar tu CBU o alias"}
            </p>
            {reseller.payoutHolder && <p className="text-gray-600">{reseller.payoutHolder}</p>}
          </div>
          <Link href="/revendedora/datos" className="flex-shrink-0 rounded-full border border-brand-400 bg-white px-4 py-2 font-semibold text-brand-700 transition-colors hover:bg-brand-50">
            {reseller.payoutAccount ? "Cambiar" : "Cargar"}
          </Link>
        </div>
      </section>

      {rewardProgress.length > 0 && (
        <div className="mb-8 rounded-2xl border border-brand-100 bg-white p-5">
          <h2 className="mb-1 font-display text-xl font-bold italic text-brand-900">Premios de esta semana</h2>
          <p className="mb-3 text-xs text-gray-500">
            {formatWeekLabel(currentWeekKey)} · llevás vendido {formatPrice(currentWeekTotal)}
          </p>
          <ul className="flex flex-col gap-4">
            {rewardProgress.map((tier) => (
              <li key={tier.id}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-900">{tier.title}</span>
                  {tier.achieved ? (
                    <span className="font-semibold text-green-600">¡Cumplido!</span>
                  ) : (
                    <span className="text-gray-500">
                      Te faltan {formatPrice(tier.remaining)} de {formatPrice(tier.targetAmount)}
                    </span>
                  )}
                </div>
                {tier.description && (
                  <p className="mb-1 text-xs text-gray-500">{tier.description}</p>
                )}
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

      <section className="mb-6 rounded-2xl border border-brand-100 bg-white p-5">
        <h2 className="mb-1 font-display text-xl font-bold italic text-brand-900">Tus ventas</h2>
        {sales.length === 0 ? (
          <p className="text-sm text-gray-600">
            Cuando una clienta compre con tu link, la venta aparece acá.
          </p>
        ) : (
          <ul className="divide-y divide-brand-100 text-sm">
            {sales.map((o, i) => (
              // Sin el id completo del pedido: con él se podría confirmar la entrega por la clienta.
              <li key={i} className="py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">{o.customerName}</p>
                    <p className="text-gray-600">
                      Pedido #{o.id.slice(-6).toUpperCase()} · {formatDate(o.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`flex-shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[o.status] ?? ""}`}
                  >
                    {LINK_SALE_STATUS_LABELS[o.status as OrderStatus] ?? o.status}
                  </span>
                </div>
                <p className="mt-2 text-gray-700">
                  {o.items
                    .map((item) => {
                      const variant = formatVariantLabel(item.variantColor, item.variantSize);
                      return `${item.quantity}x ${item.productName}${variant ? ` (${variant})` : ""}`;
                    })
                    .join(", ")}
                </p>
                <p className="mt-1 text-gray-600">{o.customerPhone}</p>
                <p className="text-gray-600">{o.customerAddress}</p>
                <div className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1">
                  <span className="text-gray-700">Total {formatPrice(o.total)}</span>
                  {o.status !== "CANCELADO" && (
                    <span className="font-semibold text-brand-700">
                      Tu comisión {o.commissionAmount === null ? "a definir" : formatPrice(o.commissionAmount)}
                      <span className="font-normal text-gray-600">
                        {o.payoutId
                          ? " · cobrada"
                          : isCollectable(o)
                            ? " · a cobrar"
                            : o.status === "ENTREGADO"
                              ? ""
                              : " · sin confirmar"}
                      </span>
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mb-6 rounded-2xl border border-brand-100 bg-white p-5">
        <h2 className="mb-1 font-display text-xl font-bold italic text-brand-900">Comisiones cobradas</h2>
        {payouts.length === 0 ? (
          <p className="text-sm text-gray-600">Todavía no hay pagos registrados.</p>
        ) : (
          <ul className="divide-y divide-brand-100 text-sm">
            {payouts.map((p) => (
              <li key={p.id} className="flex items-start justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="text-gray-900">{formatDate(p.createdAt)}</p>
                  <p className="break-all text-gray-600">
                    {p._count.orders} {p._count.orders === 1 ? "venta" : "ventas"}
                    {p.account && ` · ${p.account}`}
                  </p>
                </div>
                <p className="flex-shrink-0 font-semibold text-gray-900">{formatPrice(p.amount)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {oldPurchases.length > 0 && (
        <details className="mb-6 rounded-2xl border border-brand-100 bg-white p-5 text-sm">
          <summary className="cursor-pointer font-bold text-gray-900">
            Tus compras anteriores ({oldPurchases.length})
          </summary>
          <ul className="mt-2 divide-y divide-brand-100">
            {oldPurchases.map((o) => (
              <li key={o.id} className="flex justify-between py-2 text-gray-700">
                <span>
                  #{o.id.slice(-6).toUpperCase()} · {formatDate(o.createdAt)}
                </span>
                <span>{formatPrice(o.total)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <Link href="/revendedora/datos" className="block rounded-full border border-brand-400 bg-white px-4 py-3 text-center text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50">
        Editar mis datos
      </Link>
    </div>
  );
}

function Amount({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-gray-600">{label}</dt>
      <dd className="font-semibold text-gray-900">{formatPrice(value)}</dd>
    </div>
  );
}
