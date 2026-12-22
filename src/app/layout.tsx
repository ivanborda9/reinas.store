import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";
import "./globals.css";
import { getSiteSettings } from "@/lib/settings";
import { generateBrandShades, isValidHexColor, BRAND_SHADE_KEYS } from "@/lib/colors";
import Script from "next/script";
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["700", "900"],
  style: ["italic", "normal"],
  variable: "--font-display",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: settings.storeName,
    description: "Catálogo de ropa por mayor y menor con red de revendedoras.",
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  const primaryColor = isValidHexColor(settings.primaryColor) ? settings.primaryColor : "#db2777";
  const shades = generateBrandShades(primaryColor);

  return (
    <html lang="es">
      <head>
        <style>{`:root{${BRAND_SHADE_KEYS.map((key) => `--brand-${key}:${shades[key]};`).join("")}}`}</style>
      </head>
      <body className={`${playfair.variable} flex min-h-screen flex-col`}>
  <Script id="meta-pixel" strategy="afterInteractive">
    {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','2296983127512350');fbq('track','PageView');`}
  </Script>
  {children}
</body>
    </html>
  );
}
