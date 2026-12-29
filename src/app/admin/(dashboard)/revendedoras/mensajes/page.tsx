import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { toWhatsappNumber } from "@/lib/phone";
import { assignResellerNumbers, formatResellerNumber } from "@/lib/resellerNumber";
import { ResellerMessenger } from "@/components/admin/ResellerMessenger";

export const dynamic = "force-dynamic";

export default async function ResellerMessagesPage() {
  await assignResellerNumbers();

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
          active: r.active,
          lastMessageAt: r.lastMessageAt?.toISOString() ?? null,
        }))}
        templates={templates.map(({ id, title, body }) => ({ id, title, body }))}
        starterBody={`¡Hola {nombre}! Te escribo de ${settings.storeName}. Te habías anotado para ser revendedora. ¿Seguís interesada? Respondeme por acá y te cuento cómo seguir.`}
      />
    </div>
  );
}
