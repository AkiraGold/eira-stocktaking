"use client";

import { useEffect } from "react";
import { installOfflineFetch } from "@/offline/offlineFetch";

// Obal fetch se musí nainstalovat dřív, než komponenty začnou volat server,
// proto už při načtení modulu (efekty potomků běží dřív než efekty rodiče).
if (typeof window !== "undefined") installOfflineFetch();

function registerShellWorker() {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    // Dev HMR reuses chunk URLs; cache-first SW would keep serving broken mid-edit bundles.
    if (process.env.NODE_ENV === "development") {
        navigator.serviceWorker.getRegistrations?.().then((regs) => {
            regs.forEach((r) => r.unregister());
        });
        return;
    }
    const secure =
        window.location.protocol === "https:" ||
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";
    if (!secure) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
}

export default function OfflineBoot() {
    useEffect(() => {
        registerShellWorker();
    }, []);
    return null;
}
