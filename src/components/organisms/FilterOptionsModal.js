import React, { useState, useEffect, useRef } from "react";
import Button from "@/components/atoms/Button";
import CenteredModal from "@/components/molecules/CenteredModal";
import { INVENTORY_STATES } from "@/utils/inventoryStates";
import { modalActions, modalChoiceRow, modalGroup, modalLabelStyle, modalStack } from "@/utils/modalChrome";

const stateOptions = [
  { label: "Nenalezeno", value: INVENTORY_STATES.NOT_FOUND },
  { label: "Nalezeno", value: INVENTORY_STATES.FOUND },
  { label: "Přesun", value: INVENTORY_STATES.MOVED },
  { label: "Nový", value: INVENTORY_STATES.NEW },
  { label: "Nezkontrolováno", value: INVENTORY_STATES.UNCHECKED },
];
const hasNoteOptions = [
  { label: "Ano", value: "yes" },
  { label: "Ne", value: "no" },
];

export default function FilterOptionsModal({
  isOpen,
  onClose,
  initialState = [],
  initialHasNote = [],
  onChange,
  omitNezkontrolovano = false,
}) {
  const [state, setState] = useState(initialState);
  const [hasNote, setHasNote] = useState(initialHasNote);
  const prevIsOpen = useRef(isOpen);

  useEffect(() => {
    if (!prevIsOpen.current && isOpen) {
      const nextState = omitNezkontrolovano
        ? (initialState || []).filter((v) => v !== INVENTORY_STATES.UNCHECKED)
        : initialState || [];
      setState(nextState);
      setHasNote(initialHasNote);
    }
    prevIsOpen.current = isOpen;
  }, [isOpen, initialState, initialHasNote, omitNezkontrolovano]);

  const handleStateChange = (value) => {
    setState((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  };
  const handleHasNoteChange = (value) => {
    setHasNote((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  };

  const handleOk = () => {
    if (onChange) onChange({ state, hasNote });
    onClose();
  };

  const visibleStates = omitNezkontrolovano
    ? stateOptions.filter((opt) => opt.value !== INVENTORY_STATES.UNCHECKED)
    : stateOptions;

  return (
    <CenteredModal title="Filtry" isOpen={isOpen} onClose={onClose} height="auto" width="90vw">
      <div style={modalStack}>
        <div style={modalGroup}>
          <div style={modalLabelStyle}>Stav</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {visibleStates.map((opt) => {
              const selected = state.includes(opt.value);
              return (
                <label key={opt.value} style={modalChoiceRow(selected)}>
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => handleStateChange(opt.value)}
                    style={{ width: 18, height: 18, accentColor: "var(--accent)", cursor: "pointer" }}
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div style={modalGroup}>
          <div style={modalLabelStyle}>Má poznámku</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {hasNoteOptions.map((opt) => {
              const selected = hasNote.includes(opt.value);
              return (
                <label key={opt.value} style={modalChoiceRow(selected)}>
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => handleHasNoteChange(opt.value)}
                    style={{ width: 18, height: 18, accentColor: "var(--accent)", cursor: "pointer" }}
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div style={modalActions}>
          <Button icon="check" iconPosition="right" onClick={handleOk}>
            Použít
          </Button>
          <Button variant="secondary" icon="close" iconPosition="right" onClick={onClose}>
            Storno
          </Button>
        </div>
      </div>
    </CenteredModal>
  );
}
