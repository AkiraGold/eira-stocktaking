import React from "react";

export default function CardItemDescription({ children }) {
    return (
        <div
            style={{
                fontSize: 12,
                color: "var(--muted)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
            }}
        >
            {children}
        </div>
    );
} 