"use client";

import { useLayoutEffect, useRef } from "react";
import ListSearchField from "@/components/molecules/ListSearchField";

export default function ListSearchDock({
  value = "",
  onChange,
  onClear,
  onScanClick,
  placeholder = "Název nebo inventární číslo",
  scanLabel = "Skenovat",
  onHeightChange,
}) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const sync = () => {
      const h = ref.current ? Math.ceil(ref.current.getBoundingClientRect().height) : 0;
      onHeightChange?.(h);
    };
    sync();
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("resize", sync);
      onHeightChange?.(0);
    };
  }, [onHeightChange, value]);

  return (
    <div
      ref={ref}
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: "var(--bottom-nav-h, 0px)",
        zIndex: 140,
        background:
          "linear-gradient(180deg, transparent 0%, color-mix(in srgb, var(--bg) 55%, transparent) 55%, color-mix(in srgb, var(--bg) 78%, transparent) 100%)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 42%, #000 100%)",
        maskImage: "linear-gradient(180deg, transparent 0%, #000 42%, #000 100%)",
        padding: "18px 0 8px",
        pointerEvents: "none",
      }}
    >
      <div
        className="container"
        style={{
          margin: "0 auto",
          width: "100%",
          padding: "0 1rem",
          boxSizing: "border-box",
          pointerEvents: "auto",
          display: "flex",
          alignItems: "stretch",
          gap: 8,
        }}
      >
        <ListSearchField value={value} onChange={onChange} onClear={onClear} placeholder={placeholder} />
        {onScanClick ? (
          <button
            type="button"
            aria-label={scanLabel}
            title={scanLabel}
            onClick={onScanClick}
            style={{
              flex: "none",
              width: 48,
              height: 48,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
              borderRadius: 12,
              border: "none",
              background: "var(--accent)",
              color: "var(--accent-ink)",
              cursor: "pointer",
              boxShadow: "0 6px 16px -6px color-mix(in srgb, var(--accent) 70%, transparent)",
            }}
          >
            <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 22 }}>
              qr_code_scanner
            </span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
