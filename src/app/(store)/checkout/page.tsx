import { CheckoutForm } from "@/components/CheckoutForm";
import { isMercadoPagoEnabled } from "@/lib/mercadopago";
import { getReferral } from "@/lib/referral";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const reseller = await getReferral();
  return <CheckoutForm resellerName={reseller?.name ?? null} onlinePayment={isMercadoPagoEnabled()} />;
}
