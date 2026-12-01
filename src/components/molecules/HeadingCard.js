import React from "react";
import Link from "next/link";

const iconBtnStyle = {
  width: 36,
  height: 36,
  borderRadius: 10,
  background: "var(--surface)",
  border: "1px solid var(--line)",
  color: "var(--fg)",
  display: "grid",
  placeItems: "center",
  padding: 0,
  cursor: "pointer",
  flex: "none",
  textDecoration: "none",
  boxSizing: "border-box",
};

export default function HeadingCard({
  heading = null,
  leftActions = [],
  rightActions = [],
  trailing = null,
}) {
  const renderAction = (action, idx, position) => {
    const icon = (
      <span className="material-icons-round" style={{ fontSize: 18 }} aria-hidden="true">
        {action.icon}
      </span>
    );

    if (action.href) {
      return (
        <Link
          key={`${position}-${idx}`}
          href={action.href}
          style={iconBtnStyle}
          title={action.title}
          aria-label={action.title || action.icon}
        >
          {icon}
        </Link>
      );
    }

    return (
      <button
        key={`${position}-${idx}`}
        type="button"
        onClick={action.onClick}
        style={iconBtnStyle}
        title={action.title}
        aria-label={action.title || action.icon}
      >
        {icon}
      </button>
    );
  };

  return (
    <header
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 8,
        width: "100%",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, flex: 1 }}>
        {leftActions.map((action, idx) => renderAction(action, idx, "left"))}
        {heading ? (
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--f-display)",
              fontSize: 20,
              fontWeight: 700,
              lineHeight: 1.2,
              color: "var(--fg)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {heading}
          </h1>
        ) : null}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        {rightActions.map((action, idx) => renderAction(action, idx, "right"))}
        {trailing}
      </div>
    </header>
  );
}
