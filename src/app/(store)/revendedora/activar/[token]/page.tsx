import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { activateAccess } from "../../actions";

export const dynamic = "force-dynamic";
// El link es personal: que no lo indexe ningún buscador ni viaje a otros sitios.
export const metadata = { robots: { index: false }, referrer: "no-referrer" as const };

export default async function ActivateAccessPage({
  params,
  searchParams,
}: {
  params: { token: string };
  searchParams: { error?: string };
}) {
  const [reseller, settings] = await Promise.all([
    prisma.reseller.findUnique({ where: { accessToken: params.token } }),
    getSiteSettings(),
  ]);
  if (!reseller) redirect("/revendedora/login?usado=1");

  const inputClass = "w-full rounded-lg border border-gray-300 px-3 py-2.5";
  const labelClass = "mb-1 block text-sm font-medium text-gray-700";

  return (
    <div className="mx-auto max-w-md py-8">
      <h1 className="text-2xl font-bold text-gray-900">¡Hola, {reseller.name.split(" ")[0]}!</h1>
      <p className="mb-6 mt-1 text-gray-600">
        {reseller.username
          ? "Elegí una contraseña nueva para entrar a tu panel."
          : `Creá tu usuario y contraseña para entrar a tu panel de ${settings.storeName}.`}
      </p>

      {searchParams.error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {searchParams.error}
        </p>
      )}

      <form action={activateAccess.bind(null, params.token)} className="flex flex-col gap-4">
        <div>
          <label className={labelClass} htmlFor="username">
            Usuario
          </label>
          <input
            id="username"
            name="username"
            required
            minLength={4}
            maxLength={20}
            autoCapitalize="none"
            autoComplete="username"
            defaultValue={reseller.username ?? ""}
            className={inputClass}
          />
          <p className="mt-1 text-xs text-gray-600">Entre 4 y 20 letras o números, sin espacios.</p>
        </div>
        <div>
          <label className={labelClass} htmlFor="password">
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            className={inputClass}
          />
          <p className="mt-1 text-xs text-gray-600">Mínimo 6 caracteres.</p>
        </div>
        <div>
          <label className={labelClass} htmlFor="passwordRepeat">
            Repetí la contraseña
          </label>
          <input
            id="passwordRepeat"
            name="passwordRepeat"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          className="mt-2 rounded-lg bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700"
        >
          Entrar a mi panel
        </button>
      </form>
    </div>
  );
}
