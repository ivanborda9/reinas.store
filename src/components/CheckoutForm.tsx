"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/format";

const EMPTY_CUSTOMER = {
  name: "",
  phone: "",
  address: "",
  city: "",
  province: "",
  postalCode: "",
};

const FIELDS: {
  key: keyof typeof EMPTY_CUSTOMER;
  label: string;
  placeholder?: string;
  autoComplete: string;
  type?: string;
  half?: boolean;
}[] = [
  { key: "name", label: "Nombre y apellido", autoComplete: "name" },
  { key: "phone", label: "WhatsApp", placeholder: "Ej: 2281 444444", autoComplete: "tel", type: "tel" },
  { key: "address", label: "Dirección", placeholder: "Calle, número, piso", autoComplete: "street-address" },
  { key: "city", label: "Ciudad", autoComplete: "address-level2" },
  { key: "province", label: "Provincia", autoComplete: "address-level1", half: true },
  { key: "postalCode", label: "Código postal", autoComplete: "postal-code", half: true },
];

const PAYMENT_OPTIONS = [
  {
    value: "MERCADOPAGO",
    label: "Mercado Pago",
    detail: "Pagás ahora con tarjeta o dinero en cuenta.",
  },
  {
    value: "WHATSAPP",
    label: "Transferencia",
    detail: "Al confirmar el pedido te mostramos los datos para transferir.",
  },
];

export function CheckoutForm({
  resellerName,
  onlinePayment,
}: {
  resellerName: string | null;
  /** true si Mercado Pago está configurado. */
  onlinePayment: boolean;
}) {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();

  const [notes, setNotes] = useState("");
  const [customer, setCustomer] = useState(EMPTY_CUSTOMER);
  const [paymentMethod, setPaymentMethod] = useState(onlinePayment ? "MERCADOPAGO" : "WHATSAPP");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes,
          customer,
          paymentMethod,
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No se pudo procesar el pedido.");
        setSubmitting(false);
        return;
      }
      clear();
      if (data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
        return;
      }
      router.push(`/pedido/${data.orderId}`);
    } catch {
      setError("No se pudo procesar el pedido. Intentá nuevamente.");
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900">No tenés productos en el carrito</h1>
        <Link href="/" className="mt-4 inline-block text-brand-600 hover:underline">
          Volver al catálogo
        </Link>
      </div>
    );
  }

  if (!resellerName) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Entrá con el link de tu revendedora</h1>
        <p className="mt-2 text-gray-600">
          Para finalizar la compra, abrí de nuevo el link que te pasó. Tu carrito queda guardado en
          este navegador.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <form onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-4 lg:col-span-2">
        <h1 className="text-2xl font-bold text-gray-900">Finalizar compra</h1>

        <p className="text-sm text-gray-600">
          Tu revendedora es <strong className="text-gray-900">{resellerName}</strong>. Ella y la
          tienda van a ver estos datos para hacerte llegar el pedido.
        </p>

        <div className="grid grid-cols-2 gap-4">
          {FIELDS.map((f) => (
            <div key={f.key} className={f.half ? "" : "col-span-2"}>
              <label htmlFor={`customer-${f.key}`} className="mb-1 block text-sm font-medium text-gray-700">
                {f.label}
              </label>
              <input
                id={`customer-${f.key}`}
                required
                type={f.type ?? "text"}
                maxLength={150}
                placeholder={f.placeholder}
                autoComplete={f.autoComplete}
                value={customer[f.key]}
                onChange={(e) => {
                  const { value } = e.target;
                  setCustomer((prev) => ({ ...prev, [f.key]: value }));
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </div>
          ))}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Nota del pedido (opcional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ej: aclaraciones sobre el envío, urgencia, etc."
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
            rows={2}
          />
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium text-gray-700">Forma de pago</legend>
          {PAYMENT_OPTIONS.filter((o) => onlinePayment || o.value !== "MERCADOPAGO").map((o) => (
            <label
              key={o.value}
              className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-300 px-4 py-3 text-sm"
            >
              <input
                type="radio"
                name="paymentMethod"
                value={o.value}
                checked={paymentMethod === o.value}
                onChange={() => setPaymentMethod(o.value)}
                className="mt-0.5 h-4 w-4"
              />
              <span>
                <span className="block font-medium text-gray-900">{o.label}</span>
                <span className="block text-gray-600">{o.detail}</span>
              </span>
            </label>
          ))}
        </fieldset>

        {error && <p className="text-sm font-medium text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700 disabled:bg-gray-300"
        >
          {submitting ? "Procesando..." : "Confirmar pedido"}
        </button>
      </form>

      <div className="h-fit min-w-0 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-bold text-gray-900">Resumen del pedido</h2>
        <ul className="mb-3 flex flex-col gap-2 text-sm">
          {items.map((i) => (
            <li key={`${i.productId}-${i.variantId ?? ""}`} className="flex justify-between gap-3 text-gray-700">
              <span className="min-w-0 truncate">
                {i.quantity}x {i.name}
              </span>
              <span className="flex-shrink-0">{formatPrice(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex justify-between border-t border-gray-200 pt-2 text-lg font-bold text-gray-900">
          <span>Total</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
      </div>
    </div>
  );
}
