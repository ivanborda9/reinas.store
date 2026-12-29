import { randomBytes } from "crypto";
import { prisma } from "./prisma";
import { assignResellerNumbers } from "./resellerNumber";

export function newAccessToken(): string {
  return randomBytes(18).toString("base64url");
}

function slugFirstName(name: string): string {
  const first = name.trim().split(/\s+/)[0] || "";
  return (
    first
      .normalize("NFD")
      .replace(/[^a-zA-Z0-9]/g, "")
      .toLowerCase()
      .slice(0, 20) || "tienda"
  );
}

/**
 * Completa lo que le falte a cada revendedora: número, link de tienda y, si nunca
 * creó su contraseña, el link de acceso. Lo ya asignado no se cambia.
 */
export async function ensureResellerLinks(): Promise<void> {
  await assignResellerNumbers();

  const pending = await prisma.reseller.findMany({
    where: {
      number: { not: null },
      OR: [{ storeSlug: null }, { accessToken: null, passwordHash: null }],
    },
    select: { id: true, name: true, number: true, storeSlug: true, passwordHash: true },
  });

  // De a tandas, para no abrir cientos de conexiones la primera vez.
  for (let i = 0; i < pending.length; i += 10) {
    await Promise.all(
      pending.slice(i, i + 10).map(async (r) => {
        if (!r.storeSlug) {
          // El número es único, así que el link también.
          await prisma.reseller.updateMany({
            where: { id: r.id, storeSlug: null },
            data: { storeSlug: `${slugFirstName(r.name)}-${r.number}` },
          });
        }
        if (!r.passwordHash) {
          await prisma.reseller.updateMany({
            where: { id: r.id, accessToken: null, passwordHash: null },
            data: { accessToken: newAccessToken() },
          });
        }
      })
    );
  }
}
