import { headers } from "next/headers";

/** Dirección pública de la tienda, para armar links que se mandan por WhatsApp. */
export function getSiteUrl(): string {
  // En Vercel es el dominio propio (mohana.club), aunque se entre por otra dirección.
  const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL || headers().get("host") || "";
  return `${domain.startsWith("localhost") ? "http" : "https"}://${domain}`;
}

export function storeLink(siteUrl: string, storeSlug: string | null): string | null {
  return storeSlug ? `${siteUrl}/t/${storeSlug}` : null;
}

/** Link para crear su acceso, o el de ingreso si ya lo creó. */
export function accessLink(siteUrl: string, accessToken: string | null): string {
  return accessToken
    ? `${siteUrl}/revendedora/activar/${accessToken}`
    : `${siteUrl}/revendedora/login`;
}
