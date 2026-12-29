"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { parseLevel } from "@/lib/levels";
import { getAdminRole } from "@/lib/adminSession";
import { newAccessToken } from "@/lib/resellerLinks";

function parseResellerForm(formData: FormData) {
  return {
    name: String(formData.get("name") || "").trim(),
    email: String(formData.get("email") || "").trim() || null,
    phone: String(formData.get("phone") || "").trim() || null,
    city: String(formData.get("city") || "").trim() || null,
    code: String(formData.get("code") || "")
      .trim()
      .toUpperCase(),
    level: parseLevel(formData.get("level")),
    password: String(formData.get("password") || ""),
  };
}

export async function createReseller(formData: FormData) {
  const { password, ...data } = parseResellerForm(formData);
  if (!data.code) {
    redirect("/admin/revendedoras/nueva?error=El código es obligatorio.");
  }

  let failed = false;
  try {
    await prisma.reseller.create({
      data: { ...data, passwordHash: password ? await hashPassword(password) : null },
    });
  } catch {
    failed = true;
  }

  if (failed) {
    redirect(`/admin/revendedoras/nueva?error=El código o el email ya está en uso.`);
  }

  revalidatePath("/admin/revendedoras");
  redirect("/admin/revendedoras");
}

export async function updateReseller(id: string, formData: FormData) {
  const { password, ...data } = parseResellerForm(formData);
  await prisma.reseller.update({
    where: { id },
    data: { ...data, ...(password ? { passwordHash: await hashPassword(password) } : {}) },
  });
  revalidatePath("/admin/revendedoras");
  redirect("/admin/revendedoras");
}

export async function toggleResellerActive(id: string, active: boolean) {
  await prisma.reseller.update({ where: { id }, data: { active } });
  revalidatePath("/admin/revendedoras");
}

/** Link nuevo para entrar al panel. Sirve si perdió el anterior o se olvidó la contraseña. */
export async function regenerateAccess(id: string) {
  if ((await getAdminRole()) !== "owner") return;
  await prisma.reseller.update({ where: { id }, data: { accessToken: newAccessToken() } });
  revalidatePath(`/admin/revendedoras/${id}`);
}

export async function deleteReseller(id: string) {
  // Con ventas no se borra: se perdería quién las hizo y qué comisión se le debe.
  const orders = await prisma.order.count({ where: { resellerId: id } });
  if (orders > 0) {
    await prisma.reseller.update({ where: { id }, data: { active: false } });
  } else {
    await prisma.reseller.deleteMany({ where: { id } });
  }
  revalidatePath("/admin/revendedoras");
}
