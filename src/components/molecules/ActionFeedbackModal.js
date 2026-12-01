"use client";

import CenteredModal from "@/components/molecules/CenteredModal";
import Button from "@/components/atoms/Button";
import { modalActions, modalStack } from "@/utils/modalChrome";

/** Success feedback auto-closes; errors stay until dismissed. */
export const SUCCESS_FEEDBACK_AUTO_CLOSE_MS = 2000;

export default function ActionFeedbackModal({
  isOpen,
  onClose,
  title,
  message,
  success = false,
  autoCloseMs = SUCCESS_FEEDBACK_AUTO_CLOSE_MS,
}) {
  return (
    <CenteredModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      autoDismissMs={success ? autoCloseMs : null}
      autoDismissProgressColor={success ? "var(--ok)" : undefined}
      autoDismissEdge="bottom"
    >
      <div style={modalStack}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 10,
            color: success ? "var(--ok)" : "var(--danger)",
            fontWeight: 600,
            fontSize: 15,
            lineHeight: 1.4,
          }}
        >
          <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 22, flexShrink: 0 }}>
            {success ? "check_circle" : "error"}
          </span>
          <span>{message}</span>
        </div>
        {!success ? (
          <div style={modalActions}>
            <Button variant="secondary" icon="close" iconPosition="right" onClick={onClose}>
              Zavřít
            </Button>
          </div>
        ) : null}
      </div>
    </CenteredModal>
  );
}
