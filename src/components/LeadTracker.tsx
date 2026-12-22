"use client";

import { useEffect } from "react";

export default function LeadTracker() {
  useEffect(() => {
    const url = new URL(window.location.href);

    if (url.searchParams.get("preinscripcion") !== "1") {
      return;
    }

    const timer = window.setInterval(() => {
      const pixel = (window as Window & {
        fbq?: (...args: unknown[]) => void;
      }).fbq;

      if (typeof pixel !== "function") return;

      pixel("track", "Lead");

      url.searchParams.delete("preinscripcion");
      window.history.replaceState(
        window.history.state, "", url.toString()
      );

      window.clearInterval(timer);
    }, 250);

    return () => window.clearInterval(timer);
  }, []);

  return null;
}
