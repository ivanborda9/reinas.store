import Image from "next/image";
import { preRegisterInterest } from "@/app/(store)/revendedora/actions";
import LeadTracker from "./LeadTracker";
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
      {/* La flecha queda pegada abajo de la pantalla mientras se recorre este bloque
          y se detiene sola justo antes del formulario. */}
      <div>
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

      <div className="px-4 py-10 text-center sm:px-0">
        <div className="mx-auto flex max-w-sm items-center justify-center gap-2 sm:max-w-none">
          <HeartIcon />
          <h1 className="font-display text-3xl font-black italic tracking-wide text-brand-900 sm:text-5xl">
            {storeName}
          </h1>
        </div>
        <p className="mt-1.5 text-xs font-medium uppercase tracking-[0.25em] text-brand-500 sm:text-sm">
          Emprendé y crecé
        </p>
        <Flourish />

        <h2 className="mx-auto mt-7 max-w-sm font-display text-2xl font-bold italic text-brand-900 sm:max-w-xl sm:text-3xl">
          ¡Ganá dinero extra desde tu casa!
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-brand-900/75 sm:max-w-xl sm:text-base">
          Vas a poder comprar ropa a precio mayorista con tu propio código y revenderla al precio
          que vos quieras. La diferencia es tu ganancia. Todavía estamos armando el catálogo:
          dejanos tus datos y te avisamos apenas abrimos.
        </p>

        <div className="mx-auto mt-7 flex max-w-sm flex-col gap-2.5 sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center">
          <Badge text="Sin inversión inicial" />
          <Badge text="Excelente rentabilidad" />
          <Badge text="Manejá tus propios horarios" />
        </div>

        <a
          href="#preinscripcion"
          className="mt-9 inline-block rounded-full bg-brand-700 px-9 py-3.5 text-[15px] font-semibold tracking-wide text-white shadow-sm transition-colors hover:bg-brand-900"
        >
          ¡Sumate a {storeName}!
        </a>
      </div>

      {!submitted && <ScrollToFormArrow />}
      </div>

      <div id="preinscripcion" className="scroll-mt-20 px-4 pb-10 pt-6 sm:px-0">
        <div className="mx-auto max-w-sm rounded-3xl border border-brand-100 bg-gradient-to-b from-white to-[#f6effa] p-6 shadow-[0_8px_30px_-8px_rgba(169,74,107,0.28)] sm:max-w-md">
          {submitted ? (
            <div className="py-4 text-center">
              <LeadTracker />
              <p className="text-3xl">🎉</p>
              <h3 className="mt-2 font-display text-lg font-bold italic text-brand-900">¡Listo, ya quedaste anotada!</h3>
              <p className="mt-1 text-sm text-brand-900/75">
                Te vamos a contactar por WhatsApp apenas abramos el catálogo.
              </p>
            </div>
          ) : (
            <>
              <h3 className="font-display text-xl font-bold italic text-brand-900">Quiero anotarme</h3>
              <p className="mt-1 text-sm text-brand-900/75">
                Dejanos tus datos, no hace falta ninguna inversión.
              </p>

              {error && (
                <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
              )}

              <form action={preRegisterInterest} className="mt-4 flex flex-col gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-brand-900/80">
                    Nombre y apellido
                  </label>
                  <input
                    name="name"
                    required
                    className="w-full rounded-xl border border-brand-400/60 bg-white px-3 py-2.5 text-brand-900 placeholder:text-brand-900/50 focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-brand-900/80">WhatsApp</label>
                  <input
                    name="phone"
                    required
                    type="tel"
                    placeholder="Ej: 249 15-444444"
                    className="w-full rounded-xl border border-brand-400/60 bg-white px-3 py-2.5 text-brand-900 placeholder:text-brand-900/50 focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-brand-900/80">Localidad</label>
                  <input
                    name="city"
                    required
                    placeholder="Ej: Tandil, Buenos Aires"
                    className="w-full rounded-xl border border-brand-400/60 bg-white px-3 py-2.5 text-brand-900 placeholder:text-brand-900/50 focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-400"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-2 w-full rounded-full bg-brand-700 px-5 py-3 font-semibold tracking-wide text-white transition-colors hover:bg-brand-900"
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

function ScrollToFormArrow() {
  return (
    <div className="pointer-events-none sticky bottom-4 z-30 flex justify-center pb-2">
      <a
        href="#preinscripcion"
        className="pointer-events-auto flex flex-col items-center gap-1.5"
      >
        <span className="rounded-full border-2 border-white bg-brand-700 px-6 py-2.5 text-base font-semibold text-white shadow-lg">
          Inscribirse aquí
        </span>
        <span className="flex h-11 w-11 animate-bounce items-center justify-center rounded-full border-2 border-brand-400 bg-white text-brand-700 shadow-lg motion-reduce:animate-none">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <path d="M12 4v16M5 13l7 7 7-7" />
          </svg>
        </span>
      </a>
    </div>
  );
}

function Badge({ text }: { text: string }) {
  return (
    <span className="rounded-full border border-brand-100 bg-white/60 px-4 py-2 text-[13px] font-medium text-brand-700">
      {text}
    </span>
  );
}

function Flourish() {
  return (
    <svg
      viewBox="0 0 120 12"
      className="mx-auto mt-3 h-2.5 w-24 text-brand-400"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M2 8c14-10 28 4 42-2s28-6 42 2 20-6 32 0" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7 text-brand-700 sm:h-10 sm:w-10">
      <path d="M12 21s-6.7-4.35-9.3-8.1C.9 10.1 1.4 6.9 4 5.3c2.1-1.3 4.6-.7 6 1.1l2 2.5 2-2.5c1.4-1.8 3.9-2.4 6-1.1 2.6 1.6 3.1 4.8 1.3 7.6C18.7 16.65 12 21 12 21z" />
    </svg>
  );
}
