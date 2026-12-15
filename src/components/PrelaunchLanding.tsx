import Image from "next/image";
import { preRegisterInterest } from "@/app/(store)/revendedora/actions";

export function PrelaunchLanding({
  storeName,
  submitted,
  error,
}: {
  storeName: string;
  submitted: boolean;
  error?: string;
}) {
  return (
    <div className="-mx-4 -mb-6 -mt-6 bg-brand-50 sm:mx-0 sm:mt-0 sm:rounded-2xl">
      <div className="relative aspect-[3/4] w-full overflow-hidden sm:aspect-[16/9] sm:rounded-t-2xl">
        <Image
          src="/branding/mohana-hero.png"
          alt={storeName}
          fill
          priority
          className="object-cover object-top"
          sizes="(max-width: 640px) 100vw, 1024px"
        />
      </div>

      <div className="px-4 py-8 text-center sm:px-0">
        <div className="mx-auto flex max-w-sm items-center justify-center gap-2 sm:max-w-none">
          <HeartIcon />
          <h1 className="font-display text-3xl font-black italic tracking-wide text-brand-800 sm:text-5xl">
            {storeName}
          </h1>
        </div>
        <p className="mt-1 text-sm font-semibold uppercase tracking-[0.2em] text-brand-600">
          Emprendé y crecé
        </p>

        <h2 className="mx-auto mt-6 max-w-sm text-2xl font-bold text-gray-900 sm:max-w-xl sm:text-3xl">
          ¡Ganá dinero extra desde tu casa!
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-gray-600 sm:max-w-xl">
          Vas a poder comprar ropa a precio mayorista con tu propio código y revenderla al precio
          que vos quieras. La diferencia es tu ganancia. Todavía estamos armando el catálogo:
          dejanos tus datos y te avisamos apenas abrimos.
        </p>

        <div className="mx-auto mt-6 flex max-w-sm flex-col gap-2 sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center">
          <Badge text="Sin inversión inicial" />
          <Badge text="Excelente rentabilidad" />
          <Badge text="Manejá tus propios horarios" />
        </div>

        <a
          href="#preinscripcion"
          className="mt-8 inline-block rounded-full bg-brand-700 px-8 py-3.5 font-bold text-white shadow-sm hover:bg-brand-800"
        >
          ¡Sumate a {storeName}!
        </a>
      </div>

      <div id="preinscripcion" className="scroll-mt-20 px-4 pb-10 sm:px-0">
        <div className="mx-auto max-w-sm rounded-2xl border border-brand-100 bg-white p-5 shadow-sm sm:max-w-md">
          {submitted ? (
            <div className="py-4 text-center">
              <p className="text-3xl">🎉</p>
              <h3 className="mt-2 text-lg font-bold text-gray-900">¡Listo, ya quedaste anotada!</h3>
              <p className="mt-1 text-sm text-gray-600">
                Te vamos a contactar por WhatsApp apenas abramos el catálogo.
              </p>
            </div>
          ) : (
            <>
              <h3 className="text-lg font-bold text-gray-900">Quiero anotarme</h3>
              <p className="mt-1 text-sm text-gray-500">
                Dejanos tus datos, no hace falta ninguna inversión.
              </p>

              {error && (
                <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
              )}

              <form action={preRegisterInterest} className="mt-4 flex flex-col gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Nombre y apellido
                  </label>
                  <input
                    name="name"
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">WhatsApp</label>
                  <input
                    name="phone"
                    required
                    type="tel"
                    placeholder="Ej: 249 15-444444"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Localidad</label>
                  <input
                    name="city"
                    required
                    placeholder="Ej: Tandil, Buenos Aires"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-2 w-full rounded-full bg-brand-700 px-5 py-3 font-bold text-white hover:bg-brand-800"
                >
                  Quiero sumarme
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Badge({ text }: { text: string }) {
  return (
    <span className="rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-800">
      {text}
    </span>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7 text-brand-700 sm:h-10 sm:w-10">
      <path d="M12 21s-6.7-4.35-9.3-8.1C.9 10.1 1.4 6.9 4 5.3c2.1-1.3 4.6-.7 6 1.1l2 2.5 2-2.5c1.4-1.8 3.9-2.4 6-1.1 2.6 1.6 3.1 4.8 1.3 7.6C18.7 16.65 12 21 12 21z" />
    </svg>
  );
}
