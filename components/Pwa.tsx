"use client";

import { useEffect, useState } from "react";
import { loadBank } from "@/lib/bank";

/** Registers the service worker, then loads the words while the page is idle so every test works offline. */
export function Pwa() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const start = async () => {
      try {
        const reg = await navigator.serviceWorker.register(`/sw.js?v=${process.env.NEXT_PUBLIC_BUILD}`, { updateViaCache: "none" });
        if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
        await loadBank();
        const files = performance.getEntriesByType("resource").map((e) => e.name).filter((u) => u.includes("/_next/static/"));
        for (const w of [reg.installing, reg.waiting, reg.active]) w?.postMessage({ store: files });
      } catch {
        // Everything still works online.
      }
    };
    const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(() => void start(), { timeout: 5000 }) : setTimeout(() => void start(), 1500));
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
    return () => window.removeEventListener("load", idle);
  }, []);
  return null;
}

type InstallEvent = Event & { prompt: () => Promise<unknown> };

/** Shown only when the browser offers to install the app and it isn't installed yet. */
export function InstallButton() {
  const [offer, setOffer] = useState<InstallEvent | null>(null);
  useEffect(() => {
    const onOffer = (e: Event) => {
      e.preventDefault();
      setOffer(e as InstallEvent);
    };
    const onDone = () => setOffer(null);
    window.addEventListener("beforeinstallprompt", onOffer);
    window.addEventListener("appinstalled", onDone);
    return () => {
      window.removeEventListener("beforeinstallprompt", onOffer);
      window.removeEventListener("appinstalled", onDone);
    };
  }, []);
  if (!offer) return null;
  return (
    <button
      type="button"
      className="foot-link"
      onClick={() => {
        // An offer can be used once.
        void offer.prompt();
        setOffer(null);
      }}
    >
      Install the app
    </button>
  );
}
