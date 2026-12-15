import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/ProductCard";
import { BannerCarousel } from "@/components/BannerCarousel";
import { PrelaunchLanding } from "@/components/PrelaunchLanding";
import { getSiteSettings } from "@/lib/settings";
import { totalStock } from "@/lib/stock";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: { categoria?: string; preinscripcion?: string; preinscripcionError?: string };
}) {
  const categoria = searchParams.categoria;

  const settingsOnly = await getSiteSettings();
  if (settingsOnly.prelaunchMode) {
    return (
      <PrelaunchLanding
        storeName={settingsOnly.storeName}
        submitted={searchParams.preinscripcion === "1"}
        error={searchParams.preinscripcionError}
      />
    );
  }

  const [products, categoriesRaw, settings, banners] = await Promise.all([
    prisma.product.findMany({
      where: { active: true, ...(categoria ? { category: categoria } : {}) },
      orderBy: { createdAt: "desc" },
      include: { variants: true },
    }),
    prisma.product.findMany({
      where: { active: true },
      select: { category: true },
      distinct: ["category"],
    }),
    getSiteSettings(),
    prisma.banner.findMany({ where: { active: true }, orderBy: { position: "asc" } }),
  ]);

  const categories = categoriesRaw.map((c) => c.category).sort();

  const isCombo = (category: string) => category.toLowerCase().includes("combo");
  const comboProducts = products.filter((p) => isCombo(p.category));
  // En "Todas" los combos ya se destacan arriba, así que no se repiten abajo.
  // Si se filtra explícitamente por la categoría Combos, se ven normal en la grilla.
  const gridProducts = categoria ? products : products.filter((p) => !isCombo(p.category));

  return (
    <div>
      {banners.length > 0 ? (
        <BannerCarousel banners={banners} />
      ) : (
        <section
          className="mb-8 rounded-2xl bg-gradient-to-r from-brand-500 to-brand-700 bg-cover bg-center px-6 py-10 text-white"
          style={
            settings.bannerImageUrl
              ? { backgroundImage: `linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.35)), url(${settings.bannerImageUrl})` }
              : undefined
          }
        >
          <h1 className="text-3xl font-bold sm:text-4xl">{settings.bannerTitle}</h1>
          <p className="mt-2 max-w-xl text-brand-50">{settings.bannerSubtitle}</p>
        </section>
      )}

      {comboProducts.length > 0 && !categoria && (
        <section className="mb-8">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-gradient-to-r from-amber-500 to-pink-600 px-4 py-3 text-white shadow-sm">
            <span className="text-2xl">🔥</span>
            <div>
              <p className="text-lg font-extrabold leading-tight">Combo semanal</p>
              <p className="text-sm font-medium text-white/90">¡Súper descuento esta semana!</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {comboProducts.map((p) => (
              <div key={p.id} className="relative">
                <span className="absolute left-2 top-2 z-10 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow">
                  Combo
                </span>
                <ProductCard
                  product={{
                    id: p.id,
                    name: p.name,
                    price: p.price,
                    imageUrl: p.imageUrl,
                    category: p.category,
                    stock: totalStock(p),
                    hasVariants: p.variants.length > 0,
                  }}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href="/"
          className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
            !categoria
              ? "border-brand-600 bg-brand-600 text-white"
              : "border-brand-200 text-brand-700 hover:bg-brand-50"
          }`}
        >
          Todas
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat}
            href={`/?categoria=${encodeURIComponent(cat)}`}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
              categoria === cat
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-brand-200 text-brand-700 hover:bg-brand-50"
            }`}
          >
            {cat}
          </Link>
        ))}
      </div>

      {gridProducts.length === 0 && (categoria || comboProducts.length === 0) ? (
        <p className="py-16 text-center text-gray-500">No hay productos en esta categoría todavía.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {gridProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={{
                id: p.id,
                name: p.name,
                price: p.price,
                imageUrl: p.imageUrl,
                category: p.category,
                stock: totalStock(p),
                hasVariants: p.variants.length > 0,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
