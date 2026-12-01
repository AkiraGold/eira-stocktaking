import React from "react";

export default function CardItemNote({ children, showLabel = true }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2, color: "var(--muted)", minWidth: 0 }}>
      {showLabel ? <div style={{ fontWeight: 500, fontSize: 12 }}>Poznámka k inventuře:</div> : null}
      <div
        style={{
          fontStyle: "italic",
          fontSize: 12,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {children}
      </div>
    </div>
  );
} 