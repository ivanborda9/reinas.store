import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CopyLink } from "@/components/CopyLink";
import { ProductImage } from "@/components/ProductImage";
import { formatPrice } from "@/lib/format";
import { commissionFor, formatPercent, LEVEL_LABELS, levelPercent, parseLevel } from "@/lib/levels";
import { ensureResellerLinks } from "@/lib/resellerLinks";
import { getCurrentReseller } from "@/lib/resellerSession";
import { getSiteSettings } from "@/lib/settings";
import { getSiteUrl, storeLink } from "@/lib/siteUrl";
import { totalStock } from "@/lib/stock";

export const dynamic = "force-dynamic";

/** El catálogo como lo ve la revendedora: con lo que gana en cada artículo. */
export default async function ResellerCatalogPage({
  searchParams,
}: {
  searchParams: { categoria?: string };
}) {
  await ensureResellerLinks();
  const reseller = await getCurrentReseller();
  if (!reseller) redirect("/revendedora/login");
  if (!reseller.dni) redirect("/revendedora/datos");

  const [products, settings] = await Promise.all([
    prisma.product.findMany({
      where: { active: true },
      orderBy: { createdAt: "desc" },
      include: { variants: true },
    }),
    getSiteSettings(),
  ]);

  const percent = levelPercent(settings, reseller.level);
  const shopUrl = reseller.active ? storeLink(getSiteUrl(), reseller.storeSlug) : null;
  const categories = Array.from(new Set(products.map((p) => p.category))).sort();
  const visible = searchParams.categoria
    ? products.filter((p) => p.category === searchParams.categoria)
    : products;

  const chip = (on: boolean) =>
    `flex-shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium ${
      on ? "border-brand-700 bg-brand-700 text-white" : "border-brand-100 bg-white text-brand-700 hover:bg-brand-50"
    }`;

  return (
    <div className="py-4">
      <Link href="/revendedora/panel" className="inline-block py-1 text-sm font-semibold text-brand-700 hover:underline">
        ← Mi panel
      </Link>
      <h1 className="mt-1 font-display text-2xl font-bold italic text-brand-900">Lo que ganás con cada artículo</h1>
      <p className="mb-5 mt-1 text-gray-600">
        Nivel {LEVEL_LABELS[parseLevel(reseller.level)]}
        {percent === null
          ? ": tu porcentaje de comisión todavía no está definido."
          : `: ${formatPercent(percent)} de comisión. Esta vista es solo tuya, tus clientas no la ven.`}
      </p>

      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4">
        <Link href="/revendedora/catalogo" className={chip(!searchParams.categoria)}>
          Todas
        </Link>
        {categories.map((c) => (
          <Link
            key={c}
            href={`/revendedora/catalogo?categoria=${encodeURIComponent(c)}`}
            className={chip(searchParams.categoria === c)}
          >
            {c}
          </Link>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="py-16 text-center text-gray-600">Todavía no hay artículos cargados.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {visible.map((p) => {
            const commission = commissionFor(p.price, percent);
            return (
              <li
                key={p.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-brand-100 bg-white"
              >
                <div className="relative aspect-[4/5] w-full bg-brand-50">
                  <ProductImage
                    src={p.imageUrl}
                    alt={p.name}
                    category={p.category}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                  {totalStock(p) <= 0 && (
                    <span className="absolute right-2 top-2 rounded bg-gray-900/80 px-2 py-1 text-xs font-semibold text-white">
                      Sin stock
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-3">
                  <p className="line-clamp-2 text-sm font-medium text-gray-900">{p.name}</p>
                  <p className="mt-1 text-sm text-gray-600">Precio {formatPrice(p.price)}</p>
                  {percent !== null && commission !== null && (
                    <p className="mb-3 mt-2 rounded-xl bg-brand-50 px-3 py-2 text-brand-900">
                      <span className="block text-xs">Ganás {formatPercent(percent)}</span>
                      <span className="block text-xl font-bold leading-tight text-brand-700">{formatPrice(commission)}</span>
                    </p>
                  )}
                  {shopUrl && (
                    <div className="mt-auto pt-1">
                      <CopyLink compact url={`${shopUrl}?p=${p.id}`} />
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
