"use client";

import { useEffect, useRef } from "react";

export default function LeadTracker() {
  const sent = useRef(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (sent.current) return;

      const pixel = (window as Window & {
        fbq?: (...args: unknown[]) => void;
      }).fbq;

      if (typeof pixel !== "function") return;

      sent.current = true;
      pixel("track", "Lead");
      window.clearInterval(timer);
    }, 250);

    return () => window.clearInterval(timer);
  }, []);

  return null;
}
