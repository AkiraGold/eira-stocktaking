"use client";

import { useEffect, useState } from "react";
import Button from "@/components/atoms/Button";
import CardItemName from "@/components/atoms/CardItemName";
import CenteredModal from "@/components/molecules/CenteredModal";
import ActionFeedbackModal from "@/components/molecules/ActionFeedbackModal";
import ActionLoadingModal from "@/components/molecules/ActionLoadingModal";
import BaseItemPicker from "@/components/molecules/BaseItemPicker";
import DuplicateIdentifierModal from "@/components/molecules/DuplicateIdentifierModal";
import AddToInventoryModal from "@/components/organisms/AddToInventoryModal";
import FilterOptionsModal from "@/components/organisms/FilterOptionsModal";
import LocationPicker from "@/components/organisms/LocationPicker";
import LocationPickerModal from "@/components/organisms/LocationPickerModal";
import QRScannerModal from "@/components/organisms/QRScannerModal";
import SortOptionsModal from "@/components/organisms/SortOptionsModal";
import StatusSelectionModal from "@/components/organisms/StatusSelectionModal";
import { SHOW_DEV_SETTINGS } from "@/utils/devFlags";
import { useSelectedInventura } from "@/hooks/useSelectedInventura";
import { INVENTORY_STATES } from "@/utils/inventoryStates";
import { modalActions, modalHintStyle, modalPreviewCard, modalStack } from "@/utils/modalChrome";

const labelStyle = {
  fontSize: 12,
  fontWeight: 600,
  color: "var(--muted)",
  margin: 0,
};

const surfaceCard = {
  background: "var(--surface)",
  border: "1px solid var(--line)",
  borderRadius: 14,
  padding: "12px 14px",
  display: "flex",
  flexDirection: "column",
  gap: 10,
};

const SAMPLE_ITEM = {
  id: 9001,
  name: "Ukázkový předmět",
  note: "Dev náhled — neukládá se",
  qr: "DEV-INV-001",
  image: null,
  location: null,
  lastCheck: Date.now(),
  state: INVENTORY_STATES.UNCHECKED,
};

const SORT_OPTIONS = [
  { label: "Název", value: "name" },
  { label: "Stav", value: "state" },
  { label: "Datum", value: "date" },
];

const ENTRIES = [
  { id: "sort", label: "Řazení" },
  { id: "filter", label: "Filtry" },
  { id: "location", label: "Umístění" },
  { id: "qr", label: "QR skener" },
  { id: "status", label: "Stav položky" },
  { id: "addToInventory", label: "Přidat do inventury (majetek)" },
  { id: "baseItemPicker", label: "Vybrat základní položku" },
  { id: "duplicateId", label: "Inventární číslo pro kopii" },
  { id: "feedbackOk", label: "Feedback — úspěch" },
  { id: "feedbackErr", label: "Feedback — chyba" },
  { id: "loading", label: "Načítání (2 s)" },
  { id: "addItem", label: "Přidat položku (volba)" },
  { id: "notInInventory", label: "QR — mimo inventuru" },
  { id: "preview", label: "Náhled naskenované položky" },
  { id: "move", label: "Přesun položky" },
  { id: "scanLocation", label: "Umístění při skenu" },
  { id: "scanNotice", label: "QR Sken — upozornění" },
  { id: "conflicts", label: "Offline konflikty" },
  { id: "attachDelete", label: "Odebrat přílohu?" },
  { id: "attachMsg", label: "Zpráva (přílohy / foto)" },
];

/** Dev-only launcher for every modal shell in the app. Hidden in production. */
export default function DevModalsMenu() {
  const { selectedInventura } = useSelectedInventura();
  const [open, setOpen] = useState(null);
  const [moveLocation, setMoveLocation] = useState(null);
  const close = () => setOpen(null);

  useEffect(() => {
    if (open !== "loading") return undefined;
    const t = setTimeout(close, 2000);
    return () => clearTimeout(t);
  }, [open]);

  if (!SHOW_DEV_SETTINGS) return null;

  return (
    <>
      <div style={labelStyle}>Dev · Modaly</div>
      <div style={surfaceCard}>
        <div style={{ fontSize: 12, color: "var(--muted)", fontStyle: "italic", lineHeight: 1.4 }}>
          Otevře modal se stub daty. Jen vývoj / NEXT_PUBLIC_SHOW_DEV_SETTINGS.
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {ENTRIES.map((entry) => (
            <Button
              key={entry.id}
              variant="secondary"
              icon="open_in_new"
              iconPosition="right"
              onClick={() => setOpen(entry.id)}
              style={{ justifyContent: "space-between" }}
            >
              {entry.label}
            </Button>
          ))}
        </div>
      </div>

      <SortOptionsModal
        isOpen={open === "sort"}
        onClose={close}
        sortOptions={SORT_OPTIONS}
        initialSortBy="name"
        initialSortOrder="asc"
        onChange={close}
      />

      <FilterOptionsModal isOpen={open === "filter"} onClose={close} onChange={close} />

      <LocationPickerModal isOpen={open === "location"} onClose={close} onSave={close} initialLocation={null} />

      <QRScannerModal isOpen={open === "qr"} onClose={close} onScan={close} validate={false} />

      <StatusSelectionModal
        isOpen={open === "status"}
        onClose={close}
        itemName={SAMPLE_ITEM.name}
        onStatusSelect={close}
      />

      <AddToInventoryModal
        baseItem={open === "addToInventory" ? SAMPLE_ITEM : null}
        eventId={selectedInventura?.id}
        onClose={close}
        onAdded={close}
      />

      <BaseItemPicker isOpen={open === "baseItemPicker"} onClose={close} onSelectBaseItem={close} />

      <DuplicateIdentifierModal
        isOpen={open === "duplicateId"}
        onClose={close}
        originalCode={SAMPLE_ITEM.qr}
        onConfirm={close}
      />

      <ActionFeedbackModal
        isOpen={open === "feedbackOk"}
        onClose={close}
        title="Hotovo"
        message="Ukázková úspěšná akce."
        success
      />

      <ActionFeedbackModal
        isOpen={open === "feedbackErr"}
        onClose={close}
        title="Chyba"
        message="Ukázková chybová hláška."
        success={false}
      />

      <ActionLoadingModal isOpen={open === "loading"} message="Probíhá akce..." />

      <CenteredModal isOpen={open === "addItem"} onClose={close} title="Přidat položku">
        <div style={modalStack}>
          <Button icon="add" iconPosition="right" onClick={close}>
            Založit novou položku
          </Button>
          <Button icon="search" iconPosition="right" onClick={close}>
            Najít v majetku
          </Button>
          <div style={modalActions}>
            <Button variant="secondary" icon="close" iconPosition="right" onClick={close}>
              Storno
            </Button>
          </div>
        </div>
      </CenteredModal>

      <CenteredModal isOpen={open === "notInInventory"} onClose={close} title="QR Sken">
        <div style={modalStack}>
          <div style={{ color: "var(--danger)", fontWeight: 600 }}>
            Položka není součástí inventurního seznamu.
          </div>
          <div style={modalPreviewCard}>
            <div style={{ width: "100%", height: 140, background: "var(--line)" }} />
            <div style={{ padding: "12px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
              <CardItemName>{SAMPLE_ITEM.name}</CardItemName>
              <div style={modalHintStyle}>{SAMPLE_ITEM.note}</div>
              <div style={modalHintStyle}>QR kód: {SAMPLE_ITEM.qr}</div>
            </div>
          </div>
          <div style={modalActions}>
            <Button icon="playlist_add" iconPosition="right" onClick={close}>
              Přidat tuto položku do inventury
            </Button>
            <Button variant="secondary" icon="close" iconPosition="right" onClick={close}>
              Storno
            </Button>
          </div>
        </div>
      </CenteredModal>

      <CenteredModal isOpen={open === "preview"} onClose={close} title="Náhled naskenované položky">
        <div style={modalStack}>
          <div style={modalPreviewCard}>
            <div style={{ width: "100%", height: 150, background: "var(--line)" }} />
            <div style={{ padding: "12px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
              <CardItemName>{SAMPLE_ITEM.name}</CardItemName>
              <div style={modalHintStyle}>{SAMPLE_ITEM.note}</div>
              <div style={modalHintStyle}>QR kód: {SAMPLE_ITEM.qr}</div>
            </div>
          </div>
          <div style={modalActions}>
            <Button icon="check" iconPosition="right" onClick={close}>
              Označit jako nalezeno
            </Button>
            <Button icon="edit" iconPosition="right" onClick={close}>
              Upravit položku
            </Button>
            <Button variant="secondary" icon="close" iconPosition="right" onClick={close}>
              Storno
            </Button>
          </div>
        </div>
      </CenteredModal>

      <CenteredModal isOpen={open === "move"} onClose={close} title="Přesun položky">
        <div style={modalStack}>
          <div style={{ color: "var(--info)", fontWeight: 600 }}>
            Položka bude přesunuta do jiné místnosti
          </div>
          <div style={{ ...modalPreviewCard, padding: "12px 14px" }}>
            <CardItemName>{SAMPLE_ITEM.name}</CardItemName>
            <div style={{ ...modalHintStyle, marginTop: 4 }}>{SAMPLE_ITEM.note}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: "100%" }}>
            <LocationPicker value={null} label="Aktuální umístění:" editMode={false} />
            <span className="material-icons-round" style={{ fontSize: 24, color: "var(--fg)" }}>
              arrow_downward
            </span>
            <LocationPicker value={moveLocation} label="Nové umístění:" editMode onChange={setMoveLocation} />
          </div>
          <div style={modalActions}>
            <Button icon="check" iconPosition="right" onClick={close}>
              Potvrdit změnu lokace
            </Button>
            <Button variant="secondary" icon="close" iconPosition="right" onClick={close}>
              Storno
            </Button>
          </div>
        </div>
      </CenteredModal>

      <CenteredModal isOpen={open === "scanLocation"} onClose={close} title="Umístění">
        <div style={modalStack}>
          <LocationPicker value={moveLocation} label="Vaše umístění:" editMode onChange={setMoveLocation} />
          <div style={modalActions}>
            <Button variant="secondary" icon="close" iconPosition="right" onClick={close}>
              Zavřít
            </Button>
          </div>
        </div>
      </CenteredModal>

      <CenteredModal isOpen={open === "scanNotice"} onClose={close} title="QR Sken">
        <div style={modalStack}>
          <p style={{ ...modalHintStyle, fontStyle: "normal", color: "var(--fg)" }}>
            Ukázkové upozornění ze skenovací session (např. špatná místnost / neplatný kód).
          </p>
          <div style={modalActions}>
            <Button variant="secondary" icon="close" iconPosition="right" onClick={close}>
              Rozumím
            </Button>
          </div>
        </div>
      </CenteredModal>

      <CenteredModal isOpen={open === "conflicts"} onClose={close} title="Některé změny se neuložily">
        <div style={modalStack}>
          <p style={modalHintStyle}>
            Tyto předměty mezitím změnil někdo jiný. Platí jeho změna, ta vaše se neodeslala.
          </p>
          <div style={{ ...modalPreviewCard, padding: "10px 12px", gap: 4 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{SAMPLE_ITEM.name}</div>
            <div style={modalHintStyle}>Konfliktní změna (dev stub)</div>
          </div>
          <div style={modalActions}>
            <Button icon="check" iconPosition="right" onClick={close}>
              Rozumím
            </Button>
          </div>
        </div>
      </CenteredModal>

      <CenteredModal isOpen={open === "attachDelete"} onClose={close} title="Odebrat přílohu?" width="90vw">
        <div style={modalStack}>
          <p style={modalHintStyle}>Označit „doklad.pdf“ ke smazání po uložení?</p>
          <div style={modalActions}>
            <Button icon="delete" iconPosition="right" onClick={close}>
              Odebrat
            </Button>
            <Button variant="secondary" icon="close" iconPosition="right" onClick={close}>
              Storno
            </Button>
          </div>
        </div>
      </CenteredModal>

      <CenteredModal isOpen={open === "attachMsg"} onClose={close} title="Nelze nahrát" width="90vw">
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.45 }}>
          Soubor je příliš velký nebo nepodporovaný formát. (dev stub)
        </p>
      </CenteredModal>
    </>
  );
}
