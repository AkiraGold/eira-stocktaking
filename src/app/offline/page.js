"use client";

export default function OfflineFallbackPage() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{ background: "var(--surface-2)", color: "var(--fg)", textAlign: "center", gap: 12 }}
    >
      <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 48, color: "var(--muted)" }}>
        cloud_off
      </span>
      <h1 style={{ fontFamily: "var(--f-display)", fontSize: 22, fontWeight: 700, margin: 0 }}>
        Bez signálu
      </h1>
      <p style={{ color: "var(--muted)", maxWidth: 360, lineHeight: 1.45, margin: 0 }}>
        Tuto obrazovku aplikace ještě nemá v mezipaměti. Otevřete inventuru se signálem, nechte stránku
        načíst, pak ji můžete obnovit i offline.
      </p>
      <a href="/" style={{ color: "var(--accent)", fontWeight: 600, marginTop: 8 }}>
        Zkusit úvod
      </a>
    </div>
  );
}
