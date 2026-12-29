"use client";

import { useState } from "react";

export function CopyLink({
  url,
  label = "Copiar link",
  shareText,
  compact = false,
}: {
  url: string;
  label?: string;
  /** Si está, agrega un botón para compartirlo por WhatsApp con este texto. */
  shareText?: string;
  compact?: boolean;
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
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
      >
        {copyLabel}
      </button>
    );
  }

  return (
    <div>
      <p className="select-all break-all rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-900">
        {url}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copy}
          className="flex-1 whitespace-nowrap rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-700"
        >
          {copyLabel}
        </button>
        {shareText && (
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 whitespace-nowrap rounded-lg bg-green-700 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-green-800"
          >
            Compartir por WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
