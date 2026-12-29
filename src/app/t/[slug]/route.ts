import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { REFERRAL_COOKIE_MAX_AGE, REFERRAL_COOKIE_NAME } from "@/lib/referral";

export const dynamic = "force-dynamic";

/** Link de tienda de una revendedora: recuerda quién trajo a la clienta y abre la tienda. */
export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  const slug = params.slug.toLowerCase();
  const productId = req.nextUrl.searchParams.get("p");

  const [reseller, settings] = await Promise.all([
    prisma.reseller.findFirst({ where: { storeSlug: slug, active: true }, select: { id: true } }),
    getSiteSettings(),
  ]);

  const path =
    productId && !settings.prelaunchMode ? `/producto/${encodeURIComponent(productId)}` : "/";
  const res = NextResponse.redirect(new URL(path, req.nextUrl.origin));
  if (reseller) {
    res.cookies.set(REFERRAL_COOKIE_NAME, slug, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: REFERRAL_COOKIE_MAX_AGE,
    });
  }
  return res;
}
