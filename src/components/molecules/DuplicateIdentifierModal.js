"use client";

import { useState } from "react";
import CenteredModal from "@/components/molecules/CenteredModal";
import QRCodeInput from "@/components/molecules/QRCodeInput";
import Button from "@/components/atoms/Button";
import { useInventoryIdentifiersAvailability } from "@/hooks/useInventoryIdentifiersAvailability";
import { suggestDuplicateIdentifier } from "@/utils/duplicateIdentifier";
import { modalActions, modalHintStyle, modalStack } from "@/utils/modalChrome";

export default function DuplicateIdentifierModal({
  isOpen,
  onClose,
  originalCode,
  onConfirm,
  loading = false,
}) {
  const [code, setCode] = useState("");
  const [prevOpenKey, setPrevOpenKey] = useState({ isOpen, originalCode });
  if (isOpen !== prevOpenKey.isOpen || originalCode !== prevOpenKey.originalCode) {
    setPrevOpenKey({ isOpen, originalCode });
    if (isOpen) {
      setCode(suggestDuplicateIdentifier(originalCode));
    }
  }

  const { available, valid, checking, error } = useInventoryIdentifiersAvailability(code, {
    enabled: isOpen,
  });

  const trimmed = String(code ?? "").trim();
  const canConfirm = trimmed.length > 0 && valid && !checking && !loading;

  const handleConfirm = () => {
    if (!canConfirm) return;
    onConfirm(trimmed);
  };

  return (
    <CenteredModal
      isOpen={isOpen}
      onClose={loading ? undefined : onClose}
      title="Inventární číslo pro kopii"
      disableClickAway={loading}
    >
      <div style={modalStack}>
        <p style={modalHintStyle}>
          Kopie potřebuje vlastní inventurizační číslo / QR. Upravte návrh nebo naskenujte kód.
        </p>
        <QRCodeInput
          value={code}
          onChange={setCode}
          editMode
          validateAvailability
          checking={checking}
          available={available}
          checkError={error}
        />
        <div style={modalActions}>
          <Button icon="content_copy" iconPosition="right" onClick={handleConfirm} disabled={!canConfirm}>
            {loading ? "Duplikuji…" : "Duplikovat"}
          </Button>
          <Button variant="secondary" icon="close" iconPosition="right" onClick={onClose} disabled={loading}>
            Storno
          </Button>
        </div>
      </div>
    </CenteredModal>
  );
}
