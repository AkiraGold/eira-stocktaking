"use client";

import CenteredModal from "@/components/molecules/CenteredModal";
import { modalHintStyle, modalStack } from "@/utils/modalChrome";

export default function ActionLoadingModal({ isOpen, message = "Probíhá akce..." }) {
  return (
    <CenteredModal isOpen={isOpen} title={message} disableClickAway hideCloseButton>
      <div
        style={{
          ...modalStack,
          alignItems: "center",
          padding: "8px 0 4px",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            border: "3px solid var(--line)",
            borderTopColor: "var(--accent)",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <p style={{ ...modalHintStyle, fontStyle: "normal", textAlign: "center" }}>{message}</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </CenteredModal>
  );
}
