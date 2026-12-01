import React from "react";

export default function TextInput({
    label,
    value,
    onChange,
    type = "text",
    placeholder = "",
    inputStyle = {},
    labelStyle = {},
    multiline = false,
    ...props
}) {
    const fieldStyle = {
        width: "100%",
        boxSizing: "border-box",
        margin: 0,
        padding: multiline ? "10px 12px" : "12px",
        borderRadius: 12,
        border: "1px solid var(--line)",
        background: "var(--surface-2)",
        color: "var(--fg)",
        fontSize: 14,
        fontFamily: "var(--f-body)",
        fontWeight: 600,
        lineHeight: 1.4,
        outline: "none",
        minHeight: multiline ? 88 : 48,
        resize: multiline ? "vertical" : undefined,
        ...inputStyle,
    };

    return (
        <label style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%" }}>
            {label ? (
                <span
                    style={{
                        fontSize: 12,
                        fontWeight: 500,
                        color: "var(--muted)",
                        ...labelStyle,
                    }}
                >
                    {label}
                </span>
            ) : null}
            {multiline || type === "textarea" ? (
                <textarea
                    className="eira-text-input"
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    style={fieldStyle}
                    {...props}
                />
            ) : (
                <input
                    className="eira-text-input"
                    type={type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    style={fieldStyle}
                    {...props}
                />
            )}
        </label>
    );
}
