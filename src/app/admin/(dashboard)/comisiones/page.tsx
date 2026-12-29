import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { CopyLink } from "@/components/CopyLink";
import { summarizeCommissions } from "@/lib/commissions";
import { formatDate, formatPrice } from "@/lib/format";
import { LEVEL_LABELS, parseLevel } from "@/lib/levels";
import { formatResellerNumber } from "@/lib/resellerNumber";
import { getSiteSettings } from "@/lib/settings";
import { registerPayout, saveCommissionLevels } from "./actions";

export const dynamic = "force-dynamic";

export default async function CommissionsPage({
  searchParams,
}: {
  searchParams: { ok?: string; error?: string };
}) {
  const [settings, resellers, payouts] = await Promise.all([
    getSiteSettings(),
    prisma.reseller.findMany({
      where: { orders: { some: { viaLink: true } } },
      include: {
        orders: {
          where: { viaLink: true },
          select: { status: true, commissionAmount: true, payoutId: true },
        },
      },
      orderBy: { number: "asc" },
    }),
    prisma.commissionPayout.findMany({
      include: { reseller: { select: { name: true, number: true } }, _count: { select: { orders: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  const rows = resellers
    .map((reseller) => ({ reseller, ...summarizeCommissions(reseller.orders) }))
    .sort((a, b) => b.toCollect - a.toCollect);
  const due = rows.filter((r) => r.toCollect > 0);
  const waiting = rows.filter((r) => r.toCollect <= 0 && r.unconfirmed > 0);

  const levels = [
    { key: "commissionBronce", label: LEVEL_LABELS.BRONCE, value: settings.commissionBronce },
    { key: "commissionPlata", label: LEVEL_LABELS.PLATA, value: settings.commissionPlata },
    { key: "commissionOro", label: LEVEL_LABELS.ORO, value: settings.commissionOro },
    { key: "commissionPlatino", label: LEVEL_LABELS.PLATINO, value: settings.commissionPlatino },
  ];
  const missing = levels.some((l) => l.value === null);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Comisiones</h1>

      {searchParams.error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {searchParams.error}
        </p>
      )}
      {searchParams.ok && (
        <p role="status" className="mb-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">
          {searchParams.ok}
        </p>
      )}

      <section className="mb-6 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="font-bold text-gray-900">Porcentaje por nivel</h2>
        <p className={`mb-4 mt-1 text-sm ${missing ? "font-medium text-red-700" : "text-gray-600"}`}>
          {missing
            ? "Falta definir algún porcentaje. Hasta que lo cargues, esas revendedoras no ven cuánto ganan."
            : "Se aplica a las ventas nuevas. Las ya hechas mantienen el porcentaje que tenían."}
        </p>
        <form action={saveCommissionLevels}>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {levels.map((l) => (
              <div key={l.key}>
                <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor={l.key}>
                  {l.label} (%)
                </label>
                <input
                  id={l.key}
                  name={l.key}
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  inputMode="decimal"
                  defaultValue={l.value ?? ""}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </div>
            ))}
          </div>
          <button
            type="submit"
            className="mt-4 rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-700"
          >
            Guardar porcentajes
          </button>
        </form>
      </section>

      <section className="mb-6 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="font-bold text-gray-900">A pagar</h2>
        <p className="mb-2 mt-1 text-sm text-gray-600">
          Solo ventas con la entrega confirmada. Hacé la transferencia y después registrala acá.
        </p>
        {due.length === 0 ? (
          <p className="py-3 text-sm text-gray-700">No hay comisiones para pagar.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {due.map(({ reseller: r, toCollect }) => (
              <li key={r.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0 flex-1 sm:max-w-sm">
                  <p className="font-semibold text-gray-900">
                    <Link href={`/admin/revendedoras/${r.id}`} className="hover:underline">
                      {formatResellerNumber(r.number)} · {r.name}
                    </Link>{" "}
                    <span className="font-normal text-gray-600">({LEVEL_LABELS[parseLevel(r.level)]})</span>
                  </p>
                  <p className="mb-2 text-2xl font-bold text-gray-900">{formatPrice(toCollect)}</p>
                  {r.payoutAccount ? (
                    <>
                      <CopyLink url={r.payoutAccount} label="Copiar CBU / alias" />
                      <p className="mt-1 text-sm text-gray-600">Titular: {r.payoutHolder}</p>
                    </>
                  ) : (
                    <p className="text-sm text-red-700">Todavía no cargó su CBU o alias.</p>
                  )}
                </div>
                <form action={registerPayout.bind(null, r.id, toCollect)}>
                  <ConfirmSubmitButton
                    confirmMessage={`¿Ya le transferiste ${formatPrice(toCollect)} a ${r.name}? Esto solo registra el pago y no se puede deshacer.`}
                    className="w-full rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
                  >
                    Ya le transferí
                  </ConfirmSubmitButton>
                </form>
              </li>
            ))}
          </ul>
        )}
        {waiting.length > 0 && (
          <div className="mt-2 border-t border-gray-200 pt-4 text-sm">
            <p className="mb-1 font-semibold text-gray-900">Esperando la confirmación de entrega</p>
            <ul>
              {waiting.map(({ reseller: r, unconfirmed }) => (
                <li key={r.id} className="flex justify-between gap-4 py-1 text-gray-700">
                  <span>
                    {formatResellerNumber(r.number)} · {r.name}
                  </span>
                  <span>{formatPrice(unconfirmed)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-2 font-bold text-gray-900">Pagos registrados</h2>
        {payouts.length === 0 ? (
          <p className="text-sm text-gray-700">Todavía no registraste pagos.</p>
        ) : (
          <ul className="divide-y divide-gray-100 text-sm">
            {payouts.map((p) => (
              <li key={p.id} className="flex items-start justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="font-medium text-gray-900">
                    {formatResellerNumber(p.reseller.number)} · {p.reseller.name}
                  </p>
                  <p className="break-all text-gray-600">
                    {formatDate(p.createdAt)} · {p._count.orders}{" "}
                    {p._count.orders === 1 ? "venta" : "ventas"}
                    {p.account && ` · ${p.account}`}
                  </p>
                </div>
                <p className="flex-shrink-0 font-semibold text-gray-900">{formatPrice(p.amount)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
