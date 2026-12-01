import React from "react";
import { INVENTORY_STATES, INVENTORY_STATE_META } from "@/utils/inventoryStates";

function actionBtn(meta, { compact, pending, filled }) {
    return {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        flex: compact ? "none" : 1,
        minHeight: compact ? 40 : 44,
        minWidth: compact ? 40 : undefined,
        padding: compact ? "0 12px" : "10px 14px",
        borderRadius: 12,
        border: `1.5px solid ${meta.color}`,
        background: filled ? meta.color : "var(--surface)",
        color: filled ? "var(--accent-ink)" : meta.color,
        fontSize: compact ? 13 : 14,
        fontWeight: 700,
        fontFamily: "var(--f-body)",
        lineHeight: 1,
        whiteSpace: "nowrap",
        cursor: pending ? "default" : "pointer",
        WebkitTapHighlightColor: "transparent",
        boxSizing: "border-box",
        boxShadow: filled ? "0 2px 8px -2px rgba(0,0,0,0.25)" : "none",
    };
}

export default function QuickStateActions({ onMarkFound, onMarkNotFound, pending = false, compact = false }) {
    const found = INVENTORY_STATE_META[INVENTORY_STATES.FOUND];
    const notFound = INVENTORY_STATE_META[INVENTORY_STATES.NOT_FOUND];

    const handle = (callback) => (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (pending) return;
        callback?.();
    };

    return (
        <div
            style={{
                display: "flex",
                gap: 8,
                flex: compact ? "none" : undefined,
                marginTop: compact ? 0 : 10,
                opacity: pending ? 0.55 : 1,
                alignItems: "center",
            }}
        >
            <button
                type="button"
                onClick={handle(onMarkFound)}
                disabled={pending}
                aria-label="Označit jako nalezeno"
                style={actionBtn(found, { compact, pending, filled: true })}
            >
                <span className="material-icons-round" aria-hidden="true" style={{ fontSize: compact ? 18 : 20 }}>
                    check
                </span>
                {found.label}
            </button>
            <button
                type="button"
                onClick={handle(onMarkNotFound)}
                disabled={pending}
                aria-label="Označit jako nenalezeno"
                style={actionBtn(notFound, { compact, pending, filled: false })}
            >
                <span className="material-icons-round" aria-hidden="true" style={{ fontSize: compact ? 18 : 20 }}>
                    close
                </span>
                {notFound.label}
            </button>
        </div>
    );
}
