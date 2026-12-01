import React, { useState, useEffect, useRef } from "react";
import Button from "@/components/atoms/Button";
import ButtonGroup from "@/components/atoms/ButtonGroup";
import CenteredModal from "@/components/molecules/CenteredModal";
import { modalActions, modalGroup, modalLabelStyle, modalStack } from "@/utils/modalChrome";

export default function SortOptionsModal({
  isOpen,
  onClose,
  sortOptions = [],
  orderOptions = [
    { label: "Vzestupně", value: "asc" },
    { label: "Sestupně", value: "desc" },
  ],
  initialSortBy,
  initialSortOrder,
  onChange,
}) {
  const [sortBy, setSortBy] = useState(initialSortBy || (sortOptions[0] && sortOptions[0].value));
  const [sortOrder, setSortOrder] = useState(initialSortOrder || (orderOptions[0] && orderOptions[0].value));
  const prevIsOpen = useRef(isOpen);

  useEffect(() => {
    if (!prevIsOpen.current && isOpen) {
      setSortBy(initialSortBy || (sortOptions[0] && sortOptions[0].value));
      setSortOrder(initialSortOrder || (orderOptions[0] && orderOptions[0].value));
    }
    prevIsOpen.current = isOpen;
  }, [isOpen, initialSortBy, initialSortOrder, sortOptions, orderOptions]);

  const handleOk = () => {
    if (onChange) onChange({ sortBy, sortOrder });
    onClose();
  };

  const handleCancel = () => {
    setSortBy(initialSortBy || (sortOptions[0] && sortOptions[0].value));
    setSortOrder(initialSortOrder || (orderOptions[0] && orderOptions[0].value));
    onClose();
  };

  return (
    <CenteredModal title="Řazení" isOpen={isOpen} onClose={handleCancel} height="auto" width="90vw">
      <div style={modalStack}>
        <div style={modalGroup}>
          <div style={modalLabelStyle}>Seřadit podle</div>
          <ButtonGroup
            options={sortOptions.map((opt) => ({
              value: opt.value,
              label: opt.label,
              icon:
                opt.value === "id"
                  ? "tag"
                  : opt.value === "name"
                    ? "label"
                    : opt.value === "lastCheck"
                      ? "schedule"
                      : "note",
            }))}
            value={sortBy}
            onChange={setSortBy}
            iconPosition="left"
            orientation="vertical"
          />
        </div>

        <div style={modalGroup}>
          <div style={modalLabelStyle}>Pořadí</div>
          <ButtonGroup
            options={orderOptions.map((opt) => ({
              value: opt.value,
              label: opt.label,
              icon: opt.value === "asc" ? "arrow_upward" : "arrow_downward",
            }))}
            value={sortOrder}
            onChange={setSortOrder}
            iconPosition="left"
            orientation="vertical"
          />
        </div>

        <div style={modalActions}>
          <Button icon="check" iconPosition="right" onClick={handleOk}>
            Použít
          </Button>
          <Button variant="secondary" icon="close" iconPosition="right" onClick={handleCancel}>
            Storno
          </Button>
        </div>
      </div>
    </CenteredModal>
  );
}
