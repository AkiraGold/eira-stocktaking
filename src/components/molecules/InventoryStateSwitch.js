import React from "react";
import { ContextButton, ContextRow } from "@/components/molecules/ContextMenu";
import {
    getInventoryStateMeta,
    shouldShowMarkFoundAction,
    shouldShowMarkNotFoundAction,
} from "@/utils/inventoryStates";

export default function InventoryStateSwitch({
    state,
    onMarkFound,
    onMarkNotFound,
    onMove,
}) {
    const meta = getInventoryStateMeta(state) || {
        label: "—",
        icon: "help_outline",
        color: "var(--muted)",
        bg: "var(--surface-2)",
    };

    const actions = [];
    if (typeof onMarkFound === "function" && shouldShowMarkFoundAction(state)) {
        actions.push({
            key: "found",
            icon: "check_circle",
            label: "Nalezeno",
            action: onMarkFound,
            color: "var(--st-ok)",
        });
    }
    if (typeof onMarkNotFound === "function" && shouldShowMarkNotFoundAction(state)) {
        actions.push({
            key: "notFound",
            icon: "cancel",
            label: "Nenalezeno",
            action: onMarkNotFound,
            color: "var(--st-no)",
        });
    }
    if (typeof onMove === "function") {
        actions.push({
            key: "move",
            icon: "swap_horiz",
            label: "Přesun",
            action: onMove,
            color: "var(--st-mv)",
        });
    }

    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                width: "100%",
                boxSizing: "border-box",
                background: meta.bg,
                borderRadius: 12,
                padding: "10px 12px",
                minHeight: 44,
                color: meta.color,
            }}
        >
            <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 18, flexShrink: 0 }}>
                {meta.icon}
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "block", color: "var(--muted)", fontWeight: 500, fontSize: 12, marginBottom: 2 }}>
                    Stav v inventuře
                </span>
                <span
                    style={{
                        display: "block",
                        fontWeight: 700,
                        fontSize: 14,
                        color: meta.color,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                    }}
                >
                    {meta.label}
                </span>
            </span>
            {actions.length > 0 ? (
                <ContextButton icon="edit" ariaLabel="Změnit stav" color={meta.color}>
                    {actions.map((a) => (
                        <ContextRow
                            key={a.key}
                            icon={a.icon}
                            label={a.label}
                            action={a.action}
                            color={a.color}
                        />
                    ))}
                </ContextButton>
            ) : null}
        </div>
    );
}
