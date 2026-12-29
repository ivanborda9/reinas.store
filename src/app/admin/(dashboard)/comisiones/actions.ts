"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminRole } from "@/lib/adminSession";
import { commissionFor, RESELLER_LEVELS, levelPercent } from "@/lib/levels";
import { formatPrice } from "@/lib/format";
import { getSiteSettings } from "@/lib/settings";

const PATH = "/admin/comisiones";

async function requireOwner() {
  if ((await getAdminRole()) !== "owner") redirect("/admin/login");
}

export async function saveCommissionLevels(formData: FormData) {
  await requireOwner();
  await getSiteSettings(); // asegura que exista la fila

  const parse = (key: string): number | null => {
    const raw = String(formData.get(key) || "").trim().replace(",", ".");
    if (!raw) return null;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      redirect(`${PATH}?error=${encodeURIComponent("Los porcentajes tienen que estar entre 0 y 100.")}`);
    }
    return value;
  };

  const settings = await prisma.siteSettings.update({
    where: { id: "singleton" },
    data: {
      commissionBronce: parse("commissionBronce"),
      commissionPlata: parse("commissionPlata"),
      commissionOro: parse("commissionOro"),
      commissionPlatino: parse("commissionPlatino"),
    },
  });

  // Ventas hechas antes de definir el porcentaje de su nivel: se completan ahora.
  for (const level of RESELLER_LEVELS) {
    const percent = levelPercent(settings, level);
    if (percent === null) continue;
    const pending = await prisma.order.findMany({
      where: { viaLink: true, commissionPercent: null, commissionLevel: level },
      select: { id: true, total: true },
    });
    for (const order of pending) {
      await prisma.order.update({
        where: { id: order.id },
        data: { commissionPercent: percent, commissionAmount: commissionFor(order.total, percent) },
      });
    }
  }

  revalidatePath(PATH);
  redirect(`${PATH}?ok=${encodeURIComponent("Porcentajes guardados.")}`);
}

/** Registra una transferencia ya hecha: marca como pagadas las ventas confirmadas a cobrar. */
export async function registerPayout(resellerId: string, expectedAmount: number) {
  await requireOwner();

  let error: string | null = null;
  try {
    await prisma.$transaction(async (tx) => {
      const reseller = await tx.reseller.findUniqueOrThrow({ where: { id: resellerId } });
      const collectable = {
        resellerId,
        viaLink: true,
        status: "ENTREGADO",
        payoutId: null,
        commissionAmount: { not: null },
      };
      const orders = await tx.order.findMany({
        where: collectable,
        select: { id: true, commissionAmount: true },
      });
      const amount = orders.reduce((sum, o) => sum + (o.commissionAmount ?? 0), 0);

      // Si cambió desde que se abrió la pantalla (o ya se registró), no se paga a ciegas.
      if (amount <= 0 || amount !== expectedAmount) {
        throw new Error("CAMBIO");
      }

      const payout = await tx.commissionPayout.create({
        data: { resellerId, amount, account: reseller.payoutAccount },
      });
      const marked = await tx.order.updateMany({
        where: { ...collectable, id: { in: orders.map((o) => o.id) } },
        data: { payoutId: payout.id },
      });
      if (marked.count !== orders.length) throw new Error("CAMBIO");
    });
  } catch (err) {
    error =
      err instanceof Error && err.message === "CAMBIO"
        ? "El monto a pagar cambió o ya estaba registrado. Revisalo antes de volver a intentar."
        : "No se pudo registrar el pago. Probá de nuevo.";
  }

  revalidatePath(PATH);
  if (error) redirect(`${PATH}?error=${encodeURIComponent(error)}`);
  redirect(`${PATH}?ok=${encodeURIComponent(`Pago de ${formatPrice(expectedAmount)} registrado.`)}`);
}
