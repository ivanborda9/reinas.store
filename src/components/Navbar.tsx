"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";

export function Navbar({
  storeName,
  prelaunchMode,
}: {
  storeName: string;
  prelaunchMode?: boolean;
}) {
  const { totalCount } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-brand-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="min-w-0 truncate font-display text-xl font-bold italic tracking-wide text-brand-700 sm:text-2xl md:text-4xl"
        >
          {storeName}
        </Link>
        {!prelaunchMode && (
          <nav className="flex flex-shrink-0 items-center gap-3 text-sm font-medium text-gray-700">
            <Link href="/revendedora" className="hidden hover:text-brand-600 sm:inline">
              Quiero ser revendedora
            </Link>
            <Link
              href="/carrito"
              aria-label="Carrito"
              className="relative flex items-center rounded-full p-2 hover:bg-brand-50 hover:text-brand-600"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 3h1.5l1.5 12.5A2 2 0 0 0 8 17.5h9.5a2 2 0 0 0 2-1.7L21 7H6"
                />
                <circle cx="9" cy="21" r="1.5" fill="currentColor" stroke="none" />
                <circle cx="17" cy="21" r="1.5" fill="currentColor" stroke="none" />
              </svg>
              {totalCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-xs font-semibold text-white">
                  {totalCount}
                </span>
              )}
            </Link>
          </nav>
        )}
      </div>
      {!prelaunchMode && (
        <div className="border-t border-brand-50 px-4 py-1.5 text-center sm:hidden">
          <Link href="/revendedora" className="text-xs font-medium text-brand-600 hover:underline">
            ¿Querés ser revendedora? Sumate acá
          </Link>
        </div>
      )}
    </header>
  );
}
