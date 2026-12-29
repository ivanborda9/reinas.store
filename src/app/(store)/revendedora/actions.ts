"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { generateUniqueResellerCode } from "@/lib/resellerCode";
import { getCurrentReseller } from "@/lib/resellerSession";
import type { ActionResult } from "@/components/ActionForm";
import { parseBankAccount } from "@/lib/bankAccount";
import { toWhatsappNumber } from "@/lib/phone";
import {
  RESELLER_SESSION_COOKIE_NAME,
  SESSION_COOKIE_MAX_AGE,
  createResellerSessionToken,
} from "@/lib/auth";

function setResellerCookie(token: string) {
  cookies().set(RESELLER_SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_COOKIE_MAX_AGE,
  });
}

export async function preRegisterInterest(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const city = String(formData.get("city") || "").trim();

  if (!name || !phone || !city) {
    redirect(
      "/?preinscripcionError=" +
        encodeURIComponent("Completá tu nombre, WhatsApp y localidad.")
    );
  }

  const code = await generateUniqueResellerCode(name);

  await prisma.reseller.create({
    data: {
      name,
      phone,
      city,
      code,
      discountPercent: 0,
      active: false,
    },
  });

  redirect("/?preinscripcion=1");
}

export async function registerReseller(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const phone = String(formData.get("phone") || "").trim();
  const city = String(formData.get("city") || "").trim();
  const password = String(formData.get("password") || "");

  if (!name || !email || !city || password.length < 6) {
    redirect(
      "/revendedora/registro?error=" +
        encodeURIComponent(
          "Completá tu nombre, email, localidad y una contraseña de al menos 6 caracteres."
        )
    );
  }

  const existing = await prisma.reseller.findUnique({ where: { email } });
  if (existing) {
    redirect(
      "/revendedora/registro?error=" + encodeURIComponent("Ya existe una cuenta con ese email.")
    );
  }

  const code = await generateUniqueResellerCode(name);
  const passwordHash = await hashPassword(password);

  let reseller;
  try {
    reseller = await prisma.reseller.create({
      data: {
        name,
        email,
        phone: phone || null,
        city,
        code,
        passwordHash,
        discountPercent: 0,
        active: false,
      },
    });
  } catch {
    redirect(
      "/revendedora/registro?error=" + encodeURIComponent("Ya existe una cuenta con ese email.")
    );
  }

  const token = await createResellerSessionToken(reseller.id);
  setResellerCookie(token);
  redirect("/revendedora/panel");
}

export async function loginReseller(formData: FormData) {
  const identifier = String(formData.get("identifier") || "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") || "");

  const reseller = identifier
    ? await prisma.reseller.findUnique({
        where: identifier.includes("@") ? { email: identifier } : { username: identifier },
      })
    : null;

  if (!reseller || !reseller.passwordHash || !(await verifyPassword(password, reseller.passwordHash))) {
    redirect("/revendedora/login?error=1");
  }

  const token = await createResellerSessionToken(reseller.id);
  setResellerCookie(token);
  redirect("/revendedora/panel");
}

/** Primer ingreso (o recuperación) desde el link personal: elige usuario y contraseña. */
export async function activateAccess(
  accessToken: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const fail = (error: string): ActionResult => ({ error });

  const username = String(formData.get("username") || "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") || "");

  if (!/^[a-z0-9._-]{4,20}$/.test(username)) {
    return fail("El usuario tiene que tener entre 4 y 20 letras o números, sin espacios ni acentos.");
  }
  if (password.length < 6) return fail("La contraseña tiene que tener al menos 6 caracteres.");
  if (password !== String(formData.get("passwordRepeat") || "")) {
    return fail("Las contraseñas no coinciden.");
  }

  const reseller = await prisma.reseller.findUnique({ where: { accessToken } });
  if (!reseller) redirect("/revendedora/login?usado=1");

  const taken = await prisma.reseller.findUnique({ where: { username } });
  if (taken && taken.id !== reseller.id) return fail("Ese usuario ya está en uso. Probá con otro.");

  const passwordHash = await hashPassword(password);
  let updated = 0;
  let conflict = false;
  try {
    const result = await prisma.reseller.updateMany({
      where: { id: reseller.id, accessToken },
      data: {
        username,
        passwordHash,
        accessToken: null,
        // Mandarle el link es aprobarla. Si ya tenía acceso (recuperó la clave), no se toca.
        ...(reseller.passwordHash ? {} : { active: true }),
      },
    });
    updated = result.count;
  } catch {
    conflict = true;
  }
  if (conflict) return fail("Ese usuario ya está en uso. Probá con otro.");
  if (updated === 0) redirect("/revendedora/login?usado=1");

  setResellerCookie(await createResellerSessionToken(reseller.id));
  redirect("/revendedora/datos");
}

export async function saveMyData(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const reseller = await getCurrentReseller();
  if (!reseller) redirect("/revendedora/login");

  const fail = (error: string): ActionResult => ({ error });
  const text = (key: string) => String(formData.get(key) || "").trim().slice(0, 150);

  const name = text("name");
  const dni = text("dni").replace(/\D/g, "");
  const phone = text("phone");
  const email = text("email").toLowerCase() || null;
  const birthDate = text("birthDate") || null;
  const address = text("address");
  const city = text("city");
  const province = text("province");
  const postalCode = text("postalCode");
  const accountRaw = text("payoutAccount");
  const payoutHolder = text("payoutHolder") || null;

  if (!name || !address || !city || !province || !postalCode) {
    return fail("Completá nombre, dirección, ciudad, provincia y código postal.");
  }
  if (!/^\d{7,8}$/.test(dni)) return fail("Revisá el DNI: tienen que ser 7 u 8 números.");
  if (!toWhatsappNumber(phone)) return fail("Revisá el WhatsApp: escribilo con la característica.");

  const payoutAccount = accountRaw ? parseBankAccount(accountRaw) : null;
  if (accountRaw && !payoutAccount) {
    return fail("Revisá el CBU, CVU o alias: el CBU y el CVU tienen 22 números y el alias entre 6 y 20 caracteres.");
  }
  if (payoutAccount && !payoutHolder) return fail("Escribí a nombre de quién está la cuenta.");

  let conflict = false;
  try {
    await prisma.reseller.update({
      where: { id: reseller.id },
      data: {
        name, dni, phone, email, birthDate, address, city, province, postalCode,
        payoutAccount,
        payoutHolder: payoutAccount ? payoutHolder : null,
      },
    });
  } catch {
    conflict = true;
  }
  if (conflict) return fail("No se pudo guardar. Si cargaste un email, puede que ya esté en uso.");

  redirect("/revendedora/panel?guardado=1");
}

export async function logoutReseller() {
  cookies().delete(RESELLER_SESSION_COOKIE_NAME);
  redirect("/revendedora/login");
}
