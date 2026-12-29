import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { ensureResellerLinks } from "@/lib/resellerLinks";
import { activateAccess } from "@/app/(store)/revendedora/actions";
import { confirmDelivery } from "@/app/(store)/pedido/[id]/actions";
import { registerPayout } from "@/app/admin/(dashboard)/comisiones/actions";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  if (process.env.VERCEL_ENV !== "preview") return NextResponse.json({}, { status: 404 });
  const q = req.nextUrl.searchParams;
  const step = q.get("step");
  const maria = () => prisma.reseller.findFirstOrThrow({ where: { code: "PRUEBA01" } });
  if (step === "setup") {
    await prisma.siteSettings.update({ where: { id: "singleton" }, data: { prelaunchMode: false, primaryColor: "#B45576", storeName: "MOHANA" } });
    await prisma.reseller.upsert({ where: { code: "PRUEBA01" }, update: {}, create: { name: "María Prueba", phone: "2281 444444", city: "Azul", code: "PRUEBA01", active: false, discountPercent: 0 } });
    await ensureResellerLinks();
    const m0 = await maria();
    await prisma.siteSettings.update({ where: { id: "singleton" }, data: { prelaunchMode: true, commissionBronce: 15, commissionPlata: 20, commissionOro: 25, commissionPlatino: 30 } });
    await prisma.reseller.update({ where: { id: m0.id }, data: { dni: "11111111", address: "Calle Falsa 123", province: "Buenos Aires", postalCode: "7300", payoutAccount: "ALIAS.DE.PRUEBA", payoutHolder: "María Prueba" } });
    if ((await prisma.order.count()) === 0) {
      const prod = await prisma.product.findFirstOrThrow();
      const pay = await prisma.commissionPayout.create({ data: { resellerId: m0.id, amount: 3000, account: "ALIAS.DE.PRUEBA" } });
      const rows: [string, string, number, string | null][] = [["Clienta Uno", "CONFIRMADO", 23500, null], ["Clienta Dos", "ENVIADO", 18000, null], ["Clienta Tres", "ENTREGADO", 46500, null], ["Clienta Cuatro", "ENTREGADO", 20000, pay.id]];
      for (const [customerName, status, total, payoutId] of rows) await prisma.order.create({ data: { customerName, status, total, subtotal: total, payoutId, customerPhone: "2281 555555", customerAddress: "Avenida Ejemplo 456, Tandil, Buenos Aires (CP 7000)", resellerId: m0.id, viaLink: true, commissionLevel: "BRONCE", commissionPercent: 15, commissionAmount: total * 0.15, items: { create: [{ productId: prod.id, productName: prod.name, price: total, quantity: 1 }] } } });
    }
  }
  if (step === "activate") {
    const f = new FormData(); const p = randomBytes(9).toString("hex");
    f.set("username", q.get("u") || "maria.prueba"); f.set("password", p); f.set("passwordRepeat", q.get("bad") ? "x" : p);
    await activateAccess(q.get("t") || (await maria()).accessToken || "nada", { error: null }, f);
  }
  if (step === "confirm") await confirmDelivery(q.get("id")!);
  if (step === "payout") await registerPayout((await maria()).id, Number(q.get("amount")));
  if (step === "drop") { await prisma.$executeRawUnsafe('DROP SCHEMA "prueba" CASCADE'); return NextResponse.json({ dropped: true }); }
  const { passwordHash, ...m } = await maria();
  return NextResponse.json({ m, hasPassword: !!passwordHash, orders: await prisma.order.findMany({ include: { payout: true } }), payouts: await prisma.commissionPayout.findMany() });
}
