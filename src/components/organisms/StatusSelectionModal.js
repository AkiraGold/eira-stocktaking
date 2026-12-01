import React, { useState } from "react";
import CenteredModal from "../molecules/CenteredModal";
import Button from "../atoms/Button";
import { useInventoryStates } from "@/hooks/useInventoryStates";
import { INVENTORY_STATES } from "@/utils/inventoryStates";
import { modalActions, modalChoiceRow, modalGroup, modalHintStyle, modalStack } from "@/utils/modalChrome";

export default function StatusSelectionModal({ isOpen, onClose, onStatusSelect, itemName }) {
  const statusOptions = useInventoryStates();
  const [selectedStatus, setSelectedStatus] = useState(INVENTORY_STATES.FOUND);

  const handleConfirm = () => {
    const status = statusOptions.find((opt) => opt.value === selectedStatus);
    onStatusSelect(status);
    onClose();
  };

  return (
    <CenteredModal isOpen={isOpen} onClose={onClose} title="Stav položky" width="90vw">
      <div style={modalStack}>
        <p style={modalHintStyle}>
          Vyberte stav pro položku: <strong style={{ color: "var(--fg)", fontStyle: "normal" }}>{itemName}</strong>
        </p>

        <div style={modalGroup}>
          {statusOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setSelectedStatus(option.value)}
              style={modalChoiceRow(selectedStatus === option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div style={modalActions}>
          <Button icon="check" iconPosition="right" onClick={handleConfirm}>
            Potvrdit
          </Button>
          <Button variant="secondary" icon="close" iconPosition="right" onClick={onClose}>
            Storno
          </Button>
        </div>
      </div>
    </CenteredModal>
  );
}
