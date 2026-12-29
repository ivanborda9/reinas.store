import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentReseller } from "@/lib/resellerSession";
import { saveMyData } from "../actions";

export const dynamic = "force-dynamic";

export default async function MyDataPage({ searchParams }: { searchParams: { error?: string } }) {
  const reseller = await getCurrentReseller();
  if (!reseller) redirect("/revendedora/login");

  const field = (
    name: string,
    label: string,
    value: string | null,
    props: React.InputHTMLAttributes<HTMLInputElement> = {}
  ) => (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor={name}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        defaultValue={value ?? ""}
        maxLength={150}
        className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
        {...props}
      />
    </div>
  );

  return (
    <div className="mx-auto max-w-md py-8">
      <h1 className="text-2xl font-bold text-gray-900">Tus datos</h1>
      <p className="mb-6 mt-1 text-gray-600">
        {reseller.dni
          ? "Mantenelos al día para no tener problemas con tus pagos."
          : "Completalos para empezar a usar tu panel. Solo los ve la tienda."}
      </p>

      {searchParams.error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {searchParams.error}
        </p>
      )}

      <form action={saveMyData} className="flex flex-col gap-4">
        {field("name", "Nombre y apellido", reseller.name, { required: true, autoComplete: "name" })}
        {field("dni", "DNI", reseller.dni, { required: true, inputMode: "numeric", placeholder: "Sin puntos" })}
        {field("birthDate", "Fecha de nacimiento (opcional)", reseller.birthDate, { type: "date" })}
        {field("phone", "WhatsApp", reseller.phone, {
          required: true,
          type: "tel",
          autoComplete: "tel",
          placeholder: "Ej: 2281 444444",
        })}
        {field("email", "Email (opcional)", reseller.email, { type: "email", autoComplete: "email" })}
        {field("address", "Dirección", reseller.address, {
          required: true,
          autoComplete: "street-address",
          placeholder: "Calle, número, piso",
        })}
        {field("city", "Ciudad", reseller.city, { required: true, autoComplete: "address-level2" })}
        <div className="grid grid-cols-2 gap-4">
          {field("province", "Provincia", reseller.province, { required: true, autoComplete: "address-level1" })}
          {field("postalCode", "Código postal", reseller.postalCode, { required: true, autoComplete: "postal-code" })}
        </div>

        <h2 className="mt-4 text-lg font-bold text-gray-900">Dónde cobrás tus comisiones</h2>
        <p className="-mt-3 text-sm text-gray-600">Si todavía no lo tenés, podés cargarlo después.</p>
        {field("payoutAccount", "CBU, CVU o alias", reseller.payoutAccount, { autoCapitalize: "none" })}
        {field("payoutHolder", "Titular de la cuenta", reseller.payoutHolder)}

        <button
          type="submit"
          className="mt-2 rounded-lg bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700"
        >
          Guardar mis datos
        </button>
        {reseller.dni && (
          <Link href="/revendedora/panel" className="py-2 text-center text-sm text-gray-700 hover:underline">
            Volver a mi panel
          </Link>
        )}
      </form>
    </div>
  );
}
