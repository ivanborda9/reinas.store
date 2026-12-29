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
