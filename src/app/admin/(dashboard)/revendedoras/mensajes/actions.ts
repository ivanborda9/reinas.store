"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminRole } from "@/lib/adminSession";

async function requireOwner() {
  if ((await getAdminRole()) !== "owner") throw new Error("Sin permiso.");
}

const PATH = "/admin/revendedoras/mensajes";

export type SavedTemplate = { id: string; title: string; body: string };

export async function saveTemplate(
  id: string | null,
  title: string,
  body: string
): Promise<SavedTemplate | null> {
  await requireOwner();
  const data = { title: title.trim(), body: body.trim() };
  if (!data.title || !data.body) return null;

  const saved = id
    ? await prisma.messageTemplate.update({ where: { id }, data })
    : await prisma.messageTemplate.create({ data });
  revalidatePath(PATH);
  return { id: saved.id, title: saved.title, body: saved.body };
}

export async function deleteTemplate(id: string) {
  await requireOwner();
  await prisma.messageTemplate.deleteMany({ where: { id } });
  revalidatePath(PATH);
}

export async function markMessaged(resellerId: string) {
  await requireOwner();
  await prisma.reseller.updateMany({
    where: { id: resellerId },
    data: { lastMessageAt: new Date() },
  });
}
