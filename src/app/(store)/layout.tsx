import { CartProvider } from "@/components/CartProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSiteSettings } from "@/lib/settings";

// Paleta rosa suave de la página de preinscripción. Mientras el modo prelanzamiento
// está activo, reemplaza al color principal elegido en /admin/configuracion.
const PRELAUNCH_PALETTE =
  ":root{--brand-50:253 245 247;--brand-100:248 221 229;--brand-400:227 160 180;--brand-500:176 82 115;--brand-600:180 85 118;--brand-700:169 74 107;--brand-900:94 42 64;}";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <CartProvider>
      {settings.prelaunchMode && <style>{PRELAUNCH_PALETTE}</style>}
      <Navbar storeName={settings.storeName} prelaunchMode={settings.prelaunchMode} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
      <Footer storeName={settings.storeName} />
    </CartProvider>
  );
}
