import React from "react";

const BASE_STYLE = {
  flex: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  minHeight: 40,
  background: "var(--accent)",
  color: "var(--accent-ink)",
  border: "1px solid var(--accent)",
  borderRadius: 12,
  padding: "8px 12px",
  fontSize: 14,
  fontWeight: 700,
  fontFamily: "var(--f-body)",
  cursor: "pointer",
  boxSizing: "border-box",
};

const SECONDARY_STYLE = {
  background: "var(--surface-2)",
  color: "var(--fg)",
  border: "1px solid var(--line)",
};

const Button = ({
  children,
  icon,
  iconPosition = "left",
  variant = "default",
  className = "",
  style = {},
  ...rest
}) => {
  const isIconOnly = !children && icon;
  const baseMerged =
    variant === "secondary" ? { ...BASE_STYLE, ...SECONDARY_STYLE, ...style } : { ...BASE_STYLE, ...style };
  const mergedStyle = rest.disabled
    ? { ...baseMerged, opacity: 0.5, cursor: "not-allowed" }
    : baseMerged;

  const renderIcon = () => {
    if (!icon) return null;
    if (typeof icon === "string") {
      return (
        <span className="material-icons-round" style={{ fontSize: 18, lineHeight: 1 }}>
          {icon}
        </span>
      );
    }
    return icon;
  };

  return (
    <button
      className={`inline-flex items-center focus:outline-none ${isIconOnly ? "justify-center" : ""} ${className}`}
      style={
        isIconOnly
          ? {
              ...mergedStyle,
              flex: "none",
              width: 36,
              height: 36,
              minHeight: 36,
              padding: 0,
              borderRadius: 10,
            }
          : mergedStyle
      }
      {...rest}
    >
      {icon && iconPosition === "left" && renderIcon()}
      {children ? <span>{children}</span> : null}
      {icon && iconPosition === "right" && renderIcon()}
    </button>
  );
};

export default Button;
