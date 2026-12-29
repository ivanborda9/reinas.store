"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

/** La clienta avisa que recibió el pedido. Recién ahí la comisión queda ganada. */
export async function confirmDelivery(orderId: string) {
  await prisma.order.updateMany({
    where: { id: orderId, viaLink: true, status: "ENVIADO" },
    data: { status: "ENTREGADO", deliveredAt: new Date(), deliveredBy: "CLIENTA" },
  });
  revalidatePath(`/pedido/${orderId}`);
}
