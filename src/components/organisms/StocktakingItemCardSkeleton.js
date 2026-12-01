import React from "react";

export default function StocktakingItemCardSkeleton({ compact = false, variant = null }) {
  const isPicture = (variant || (compact ? "picture" : "detailed")) === "picture";
  const pulse = {
    background: "linear-gradient(90deg, var(--skeleton) 25%, var(--line) 50%, var(--skeleton) 75%)",
    backgroundSize: "200% 100%",
    animation: "loading 1.5s infinite",
    borderRadius: 4,
  };

  if (!isPicture) {
    return (
      <div
        style={{
          borderRadius: 14,
          background: "var(--surface)",
          border: "1px solid var(--line)",
          overflow: "hidden",
          minWidth: 0,
        }}
      >
        <div style={{ width: "100%", height: 120, borderRadius: 0, ...pulse }} />
        <div style={{ padding: "12px 14px" }}>
          <div style={{ height: 16, width: "55%", ...pulse }} />
          <div style={{ height: 12, width: "75%", marginTop: 8, ...pulse }} />
          <div style={{ height: 12, width: "45%", marginTop: 6, ...pulse }} />
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 12px",
        borderRadius: 14,
        background: "var(--surface)",
        border: "1px solid var(--line)",
        minWidth: 0,
      }}
    >
      <div style={{ width: 44, height: 44, borderRadius: 10, flex: "none", ...pulse }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
          <div style={{ height: 16, width: "55%", ...pulse }} />
          <div style={{ height: 20, width: 24, ...pulse }} />
        </div>
        <div style={{ height: 12, width: "75%", marginTop: 8, ...pulse }} />
        <div style={{ height: 12, width: "45%", marginTop: 6, ...pulse }} />
      </div>
    </div>
  );
}
