import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const REFERRAL_COOKIE_NAME = "tienda_ref";
export const REFERRAL_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 días

/** Revendedora activa cuyo link trajo a esta clienta, si hay. */
export async function getReferral() {
  const slug = cookies().get(REFERRAL_COOKIE_NAME)?.value;
  if (!slug) return null;
  return prisma.reseller.findFirst({
    where: { storeSlug: slug, active: true },
    select: { id: true, name: true, level: true },
  });
}
