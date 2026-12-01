"use client";
import React from "react";
import { useBuildings, useStoreys, useRooms } from "@/hooks/useBuildings";

function formatLocationParts(buildingText, storeyText, roomText) {
  const clean = (p) => {
    const s = p != null ? String(p).trim() : "";
    return s && s !== "-" ? s : null;
  };
  const building = clean(buildingText);
  const storey = clean(storeyText);
  const room = clean(roomText);
  if (room) return [storey || building, room].filter(Boolean).join(" · ");
  if (storey) return [building, storey].filter(Boolean).join(" · ");
  if (building) return building;
  return "Vyberte místnost";
}

export default function LocationModalTrigger({
  onClick,
  location,
  editMode = true,
  label = null,
  actionIcon = "edit",
  actionLabel = "Změnit místnost",
}) {
  const { buildings } = useBuildings();
  const building = Array.isArray(buildings) ? buildings.find((b) => b.id === location?.building) : undefined;
  const { storeys } = useStoreys(location?.building);
  const storey = Array.isArray(storeys) ? storeys.find((s) => s.id === location?.storey) : undefined;
  const { rooms } = useRooms(location?.building, location?.storey);
  const room = Array.isArray(rooms) ? rooms.find((r) => r.id === location?.room) : undefined;

  const buildingText = building?.text || null;
  const storeyText = storey?.text || null;
  const roomText = room?.text || null;
  const text = formatLocationParts(buildingText, storeyText, roomText);
  const hasLocation = Boolean(location?.building || location?.storey || location?.room);
  const showLabel = Boolean(label);

  const row = (
    <>
      <span
        className="material-icons-round"
        aria-hidden="true"
        style={{ fontSize: 18, color: "var(--accent)", flexShrink: 0 }}
      >
        location_on
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        {showLabel ? (
          <span style={{ display: "block", color: "var(--muted)", fontWeight: 500, fontSize: 12, marginBottom: 2 }}>
            {label}
          </span>
        ) : null}
        <span
          style={{
            display: "block",
            fontWeight: 700,
            fontSize: 14,
            color: "var(--fg)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {text}
        </span>
      </span>
      {editMode ? (
        <span
          className="material-icons-round"
          aria-hidden="true"
          style={{ fontSize: 18, color: "var(--accent)", flexShrink: 0 }}
        >
          {actionIcon}
        </span>
      ) : null}
    </>
  );

  const shellStyle = {
    display: "flex",
    alignItems: "center",
    gap: 8,
    width: "100%",
    boxSizing: "border-box",
    textAlign: "left",
    background: "var(--accent-soft)",
    border: "1px solid color-mix(in srgb, var(--accent) 55%, var(--line))",
    borderRadius: 12,
    padding: "10px 12px",
    minHeight: 44,
    color: "var(--fg)",
    opacity: hasLocation || editMode ? 1 : 0.75,
  };

  if (editMode) {
    return (
      <button type="button" onClick={onClick} aria-label={actionLabel} style={{ ...shellStyle, cursor: "pointer" }}>
        {row}
      </button>
    );
  }

  return <div style={shellStyle}>{row}</div>;
}
