import React from "react";
import {
    INVENTORY_STATES,
    INVENTORY_STATE_FILTER_ORDER,
    INVENTORY_STATE_META,
} from "@/utils/inventoryStates";

function chipStyle(active, color, bg) {
    return {
        flex: "none",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        minHeight: 36,
        padding: "0 12px",
        borderRadius: 10,
        border: `1px solid ${active ? color : "var(--line)"}`,
        background: active ? bg : "var(--surface)",
        color: active ? color : "var(--muted)",
        fontSize: 13,
        fontWeight: 700,
        whiteSpace: "nowrap",
        cursor: "pointer",
        boxSizing: "border-box",
    };
}

function Count({ value }) {
    if (value == null || Number.isNaN(Number(value))) return null;
    return (
        <span style={{ fontWeight: 800, fontVariantNumeric: "tabular-nums", opacity: 0.9 }}>
            {Number(value)}
        </span>
    );
}

export default function StateFilterChips({
    value = [],
    onChange,
    omitUnchecked = false,
    counts = null,
}) {
    const selected = Array.isArray(value) ? value : [];
    const states = omitUnchecked
        ? INVENTORY_STATE_FILTER_ORDER.filter((s) => s !== INVENTORY_STATES.UNCHECKED)
        : INVENTORY_STATE_FILTER_ORDER;

    const byState = counts && typeof counts === "object" ? counts : null;
    const total =
        byState == null
            ? null
            : states.reduce((sum, state) => sum + (Number(byState[state]) || 0), 0);

    const toggle = (state) => {
        const next = selected.includes(state)
            ? selected.filter((s) => s !== state)
            : [...selected, state];
        onChange?.(next);
    };

    const allActive = selected.length === 0;

    return (
        <div
            role="group"
            aria-label="Filtr podle stavu"
            style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2, scrollbarWidth: "none" }}
        >
            <button
                type="button"
                aria-pressed={allActive}
                onClick={() => onChange?.([])}
                style={chipStyle(allActive, "var(--fg)", "var(--surface-2)")}
            >
                Vše
                {total != null ? (
                    <>
                        {" "}
                        <Count value={total} />
                    </>
                ) : null}
            </button>
            {states.map((state) => {
                const meta = INVENTORY_STATE_META[state];
                const active = selected.includes(state);
                const count = byState ? Number(byState[state]) || 0 : null;
                return (
                    <button
                        key={state}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggle(state)}
                        style={chipStyle(active, meta.color, meta.bg)}
                    >
                        <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 16 }}>
                            {meta.icon}
                        </span>
                        {meta.label}
                        {count != null ? (
                            <>
                                {" "}
                                <Count value={count} />
                            </>
                        ) : null}
                    </button>
                );
            })}
        </div>
    );
}
