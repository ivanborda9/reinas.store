import Link from "next/link";
import { loginReseller } from "../actions";

export default function LoginRevendedoraPage({
  searchParams,
}: {
  searchParams: { error?: string; usado?: string };
}) {
  return (
    <div className="mx-auto max-w-md py-10">
      <h1 className="mb-1 font-display text-3xl font-bold italic text-brand-900">Ingresá a tu panel</h1>
      <p className="mb-6 text-sm text-gray-600">Mirá tus ventas, tus comisiones y tu link de tienda.</p>

      {searchParams.error && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          Usuario o contraseña incorrectos.
        </p>
      )}
      {searchParams.usado && (
        <p className="mb-4 rounded-lg bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
          Ese link de acceso ya se usó o fue reemplazado. Si ya creaste tu usuario, ingresá acá. Si
          no, pedinos un link nuevo.
        </p>
      )}

      <form action={loginReseller} className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="identifier">Usuario o email</label>
          <input
            id="identifier"
            name="identifier"
            autoCapitalize="none"
            autoComplete="username"
            required
            autoFocus
            className="w-full rounded-xl border border-brand-400/60 bg-white px-3 py-2.5 text-gray-900 focus:border-brand-700 focus:outline-none focus:ring-1 focus:ring-brand-700"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="password">Contraseña</label>
          <input
            id="password"
            name="password"
            autoComplete="current-password"
            type="password"
            required
            className="w-full rounded-xl border border-brand-400/60 bg-white px-3 py-2.5 text-gray-900 focus:border-brand-700 focus:outline-none focus:ring-1 focus:ring-brand-700"
          />
        </div>
        <button
          type="submit"
          className="mt-2 rounded-full bg-brand-700 px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-900"
        >
          Ingresar
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-gray-600">
        ¿Olvidaste tu contraseña? Escribinos y te mandamos un link nuevo.
      </p>

      <p className="mt-4 text-center text-sm text-gray-600">
        ¿Todavía no tenés cuenta?{" "}
        <Link href="/revendedora/registro" className="text-brand-700 hover:underline">
          Registrate acá
        </Link>
      </p>
    </div>
  );
}
