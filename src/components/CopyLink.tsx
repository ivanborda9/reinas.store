"use client";

import { useState } from "react";

export function CopyLink({
  url,
  label = "Copiar link",
  shareText,
  compact = false,
  brand = false,
}: {
  url: string;
  label?: string;
  /** Si está, agrega un botón para compartirlo por WhatsApp con este texto. */
  shareText?: string;
  compact?: boolean;
  /** Colores de la tienda (panel de revendedoras) en vez de los neutros del admin. */
  brand?: boolean;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2500);
  }

  const copyLabel =
    state === "copied" ? "¡Copiado!" : state === "failed" ? "Mantené apretado el link" : label;

  if (compact && state !== "failed") {
    return (
      <button
        type="button"
        onClick={copy}
        className="w-full rounded-full border border-brand-400 bg-white px-3 py-2 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
      >
        {copyLabel}
      </button>
    );
  }

  return (
    <div>
      <p className={`select-all break-all border px-4 py-2.5 text-sm ${
          brand
            ? "rounded-xl border-brand-100 bg-brand-50 font-medium text-brand-900"
            : "rounded-lg border-gray-200 bg-gray-50 text-gray-900"
        }`}>
        {url}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copy}
          className={`flex-1 whitespace-nowrap px-4 text-sm font-semibold text-white transition-colors ${
            brand
              ? "rounded-full bg-brand-700 py-3 hover:bg-brand-900"
              : "rounded-lg bg-gray-900 py-2.5 hover:bg-gray-700"
          }`}
        >
          {copyLabel}
        </button>
        {shareText && (
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 whitespace-nowrap rounded-full border border-brand-400 bg-white px-4 py-3 text-center text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
          >
            Compartir por WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
