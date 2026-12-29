import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { toWhatsappNumber } from "@/lib/phone";
import { ensureResellerLinks } from "@/lib/resellerLinks";
import { accessLink, getSiteUrl, storeLink } from "@/lib/siteUrl";
import { formatResellerNumber } from "@/lib/resellerNumber";
import { ResellerMessenger } from "@/components/admin/ResellerMessenger";

export const dynamic = "force-dynamic";

export default async function ResellerMessagesPage() {
  await ensureResellerLinks();
  const siteUrl = getSiteUrl();

  const [resellers, templates, settings] = await Promise.all([
    prisma.reseller.findMany({
      where: { OR: [{ email: null }, { NOT: { email: { endsWith: "@example.com" } } }] },
      orderBy: { number: "asc" },
    }),
    prisma.messageTemplate.findMany({ orderBy: { createdAt: "asc" } }),
    getSiteSettings(),
  ]);

  return (
    <div>
      <Link href="/admin/revendedoras" className="text-sm text-brand-600 hover:underline">
        ← Revendedoras
      </Link>
      <h1 className="mb-6 mt-1 text-2xl font-bold text-gray-900">Enviar WhatsApp</h1>
      <ResellerMessenger
        resellers={resellers.map((r) => ({
          id: r.id,
          number: formatResellerNumber(r.number),
          name: r.name,
          phone: r.phone,
          whatsapp: toWhatsappNumber(r.phone),
          city: r.city,
          code: r.code,
          accessLink: accessLink(siteUrl, r.accessToken),
          storeLink: storeLink(siteUrl, r.storeSlug) ?? "",
          active: r.active,
          lastMessageAt: r.lastMessageAt?.toISOString() ?? null,
        }))}
        templates={templates.map(({ id, title, body }) => ({ id, title, body }))}
        starters={[
          {
            title: "Acceso al panel",
            body: `¡Hola {nombre}! Te escribo de ${settings.storeName}. Ya está listo tu panel de revendedora. Entrá con este link, creá tu usuario y contraseña y completá tus datos: {link_acceso}\n\nEs personal, no lo compartas.`,
          },
          {
            title: "Volver a contactar",
            body: `¡Hola {nombre}! Te escribo de ${settings.storeName}. Te habías anotado para ser revendedora. ¿Seguís interesada? Respondeme por acá y te cuento cómo seguir.`,
          },
        ]}
      />
    </div>
  );
}
