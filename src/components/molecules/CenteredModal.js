import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const closeBtnStyle = {
  width: 36,
  height: 36,
  borderRadius: 10,
  border: "1px solid var(--line)",
  background: "var(--surface)",
  color: "var(--fg)",
  display: "grid",
  placeItems: "center",
  padding: 0,
  cursor: "pointer",
  flex: "none",
  boxSizing: "border-box",
};

export default function CenteredModal({
  isOpen,
  onClose,
  children,
  title,
  style = {},
  contentStyle = {},
  titleStyle = {},
  width = "90vw",
  height = "auto",
  disableClickAway = false,
  hideCloseButton = false,
  autoDismissMs = null,
  autoDismissProgressColor = "var(--ok)",
  autoDismissEdge = "bottom",
}) {
  const modalRef = useRef(null);
  const [dismissRunId, setDismissRunId] = useState(0);
  const dismissKey = isOpen && autoDismissMs != null ? `open-${autoDismissMs}` : null;
  const [prevDismissKey, setPrevDismissKey] = useState(dismissKey);
  if (dismissKey !== prevDismissKey) {
    setPrevDismissKey(dismissKey);
    if (dismissKey != null) {
      setDismissRunId((id) => id + 1);
    }
  }

  useEffect(() => {
    if (disableClickAway || !isOpen) return;
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose, disableClickAway]);

  useEffect(() => {
    if (isOpen) {
      const scrollY = window.scrollY;

      document.body.style.overflow = "hidden";
      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = "100%";

      return () => {
        document.body.style.overflow = "";
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.width = "";
        window.scrollTo(0, scrollY);
      };
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || autoDismissMs == null || !onClose) return;
    const timer = setTimeout(onClose, autoDismissMs);
    return () => clearTimeout(timer);
  }, [isOpen, autoDismissMs, onClose, dismissRunId]);

  const showDismissProgress = isOpen && autoDismissMs != null && autoDismissMs > 0;
  const dismissOnTop = autoDismissEdge === "top";

  const modalContent = (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100dvh",
        background: isOpen ? "rgba(0, 0, 0, 0.45)" : "rgba(0, 0, 0, 0)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        transition: "background 0.2s ease",
        pointerEvents: isOpen ? "auto" : "none",
        opacity: isOpen ? 1 : 0,
        ...style,
      }}
    >
      <div
        className="container"
        ref={modalRef}
        style={{
          padding: "1rem",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 14,
            position: "relative",
            boxShadow: "0 8px 28px rgba(0,0,0,0.14)",
            minHeight: 40,
            height: height === "auto" ? "auto" : height,
            maxHeight: "calc(100dvh - 2rem)",
            width,
            maxWidth: "calc(100vw - 2rem)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            transform: isOpen ? "scale(1)" : "scale(0.97)",
            transition: "transform 0.2s ease",
            willChange: "transform",
          }}
        >
          {showDismissProgress && (
            <div
              key={dismissRunId}
              aria-hidden
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                height: 3,
                ...(dismissOnTop ? { top: 0 } : { bottom: 0 }),
                background: autoDismissProgressColor,
                transformOrigin: "left center",
                animation: `centeredModalDismissProgress ${autoDismissMs}ms linear forwards`,
                borderRadius: dismissOnTop ? "14px 14px 0 0" : "0 0 14px 14px",
                zIndex: 2,
                pointerEvents: "none",
              }}
            />
          )}
          {(title || (onClose && !hideCloseButton)) && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                padding: "12px 14px",
                paddingBottom: title ? 0 : 12,
                ...titleStyle,
              }}
            >
              {title ? (
                <h3
                  style={{
                    margin: 0,
                    fontFamily: "var(--f-display)",
                    fontSize: 20,
                    fontWeight: 700,
                    lineHeight: 1.2,
                    color: "var(--fg)",
                    paddingRight: onClose && !hideCloseButton ? 8 : 0,
                    minWidth: 0,
                  }}
                >
                  {title}
                </h3>
              ) : (
                <span />
              )}
              {onClose && !hideCloseButton ? (
                <button type="button" onClick={onClose} style={closeBtnStyle} aria-label="Zavřít" title="Zavřít">
                  <span className="material-icons-round" style={{ fontSize: 18 }} aria-hidden="true">
                    close
                  </span>
                </button>
              ) : null}
            </div>
          )}

          <div
            style={{
              flex: 1,
              overflow: "auto",
              overscrollBehavior: "contain",
              WebkitOverflowScrolling: "touch",
              touchAction: "pan-y",
              padding: "12px 14px",
              display: "flex",
              flexDirection: "column",
              ...contentStyle,
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof window !== "undefined" && isOpen) {
    return createPortal(
      <>
        <style>{`
                    @keyframes centeredModalDismissProgress {
                        from { transform: scaleX(0); }
                        to { transform: scaleX(1); }
                    }
                `}</style>
        {modalContent}
      </>,
      document.body
    );
  }

  return null;
}
