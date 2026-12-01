"use client";

export default function ListSearchField({
  value = "",
  onChange,
  onClear,
  placeholder = "Hledat...",
}) {
  return (
    <label
      style={{
        flex: 1,
        minWidth: 0,
        display: "flex",
        alignItems: "center",
        gap: 8,
        borderRadius: 12,
        background: "var(--surface)",
        border: "1px solid var(--line)",
        padding: "0 10px",
        minHeight: 48,
      }}
    >
      <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 20, color: "var(--muted)" }}>
        search
      </span>
      <input
        type="text"
        inputMode="search"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        style={{
          flex: 1,
          minWidth: 0,
          border: "none",
          outline: "none",
          background: "transparent",
          fontSize: 16,
          color: "var(--fg)",
        }}
      />
      {value ? (
        <button
          type="button"
          aria-label="Vymazat hledání"
          onClick={() => (onClear ? onClear() : onChange?.(""))}
          style={{ border: "none", background: "none", cursor: "pointer", padding: 4, display: "flex" }}
        >
          <span className="material-icons-round" style={{ fontSize: 18, color: "var(--muted)" }}>
            close
          </span>
        </button>
      ) : null}
    </label>
  );
}
