import React, { useRef, useLayoutEffect, useState } from "react";
import Link from "next/link";
import PictureInput from "@/components/molecules/PictureInput";
import CardContainer from "@/components/atoms/CardContainer";
import DetailCardRow from "@/components/atoms/DetailCardRow";
import { HOME_PATH, backIconForReturnTo, sanitizeReturnTo } from "@/utils/inventoryNavigation";
import LocationPicker from "@/components/organisms/LocationPicker";
import QRCodeInput from "@/components/molecules/QRCodeInput";
import TextInput from "@/components/atoms/TextInput";
import ItemAttachmentsSection from "@/components/molecules/ItemAttachmentsSection";
import PageLoadingScreen from "@/components/atoms/PageLoadingScreen";
import InventoryStateSwitch from "@/components/molecules/InventoryStateSwitch";
import { getEffectiveInvNumber } from "@/utils/inventoryStates";

function formatCheck(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("cs-CZ", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function resolveCheckedBy(item) {
  return item?.lastCheckBy || item?.checkedBy || item?.lastCheckUser || item?.modifiedBy || "";
}

function InlineNote({ value, onSave, saving }) {
  const [draft, setDraft] = useState(value || "");
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    setDraft(value || "");
  }
  const dirty = (draft || "") !== (value || "");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <TextInput
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        label="Poznámka k inventuře"
        placeholder="Napište poznámku…"
        multiline
      />
      {dirty ? (
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            onClick={() => setDraft(value || "")}
            style={{
              flex: 1,
              minHeight: 40,
              borderRadius: 12,
              border: "1px solid var(--line)",
              background: "var(--surface-2)",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Zrušit
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => onSave?.(draft)}
            style={{
              flex: 2,
              minHeight: 40,
              borderRadius: 12,
              border: "none",
              background: "var(--ink-soft)",
              color: "var(--on-ink)",
              fontWeight: 700,
              cursor: "pointer",
              opacity: saving ? 0.6 : 1,
            }}
          >
            {saving ? "Ukládám…" : "Uložit poznámku"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

const secBtn = {
  flex: 1,
  minHeight: 40,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  borderRadius: 12,
  border: "1px solid var(--line)",
  background: "var(--surface-2)",
  color: "var(--fg)",
  fontWeight: 600,
  fontSize: 14,
  cursor: "pointer",
};

const dangerBtn = {
  minHeight: 40,
  width: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  borderRadius: 12,
  border: "1px solid color-mix(in srgb, var(--danger) 35%, var(--line))",
  background: "color-mix(in srgb, var(--st-no-bg) 80%, var(--surface))",
  color: "var(--danger)",
  fontWeight: 700,
  fontSize: 14,
  cursor: "pointer",
};

const backBtn = {
  width: 36,
  height: 36,
  borderRadius: 10,
  background: "var(--surface)",
  border: "1px solid var(--line)",
  color: "var(--fg)",
  display: "grid",
  placeItems: "center",
  textDecoration: "none",
  flex: "none",
};

function PropertyRows({ item }) {
  if (!item?.properties || !Array.isArray(item.properties) || item.properties.length === 0) return null;
  return (
    <CardContainer className="gap-2">
      {item.properties
        .slice()
        .sort((a, b) => (a.priority || 0) - (b.priority || 0))
        .map((prop, index) => {
          const label = prop.label || prop.key || `Vlastnost ${index + 1}`;
          const value = prop.value || "";
          const key = prop.metaCode || prop.key || `prop_${index}`;
          return <DetailCardRow key={key} label={label + ":"} value={value} />;
        })}
    </CardContainer>
  );
}

export default function StocktakingItemDetailTemplate({
  item,
  editItem,
  editMode,
  onEditItemChange,
  onEditModeChange,
  onDelete,
  onDuplicate,
  onSave,
  onMove,
  onMarkFound,
  onMarkNotFound,
  showMove = false,
  showFoundActions = false,
  loading,
  error,
  returnTo = HOME_PATH,
  bottomPadding = 0,
  setBottomPadding,
  barRendered,
  setBarRendered,
  showInventoryDetails = true,
  attachmentsRef = null,
  onSaveNote,
  noteSaving = false,
}) {
  const inventoryLayout = Boolean(showFoundActions);
  const bottomBarRef = useRef(null);
  useLayoutEffect(() => {
    if (editMode && barRendered && bottomBarRef.current && setBottomPadding) {
      setBottomPadding(bottomBarRef.current.offsetHeight);
    }
  }, [editMode, barRendered, setBottomPadding]);

  if (loading) return <PageLoadingScreen />;
  if (error) return <PageLoadingScreen message={`Chyba: ${error.message}`} />;
  if (!item) return <PageLoadingScreen message="Položka nenalezena" />;

  const invCode = getEffectiveInvNumber(item);

  return (
    <div className="relative min-h-screen flex flex-col" style={{ background: "var(--bg)" }}>
      <main
        className="flex flex-col items-center"
        style={{ minHeight: "calc(100dvh - var(--bottom-nav-h, 0px))", paddingBottom: bottomPadding || 16 }}
      >
        <div className="flex flex-col container" style={{ width: "100%", padding: "1rem", gap: 14, boxSizing: "border-box" }}>
          <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <Link href={sanitizeReturnTo(returnTo, HOME_PATH)} aria-label="Zpět" title="Zpět" style={backBtn}>
              <span className="material-icons-round" style={{ fontSize: 18 }}>
                {backIconForReturnTo(returnTo)}
              </span>
            </Link>
            <span />
          </header>

          {editMode ? (
            editItem ? (
              <>
                <PictureInput
                  value={editItem.image || ""}
                  itemId={editItem.id}
                  editMode={true}
                  onChange={(img) => onEditItemChange({ ...editItem, image: img })}
                />
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ fontWeight: 700, fontSize: 18, fontFamily: "var(--f-display)", color: "var(--fg)" }}>
                    {editItem.name}
                  </div>
                  <TextInput
                    value={editItem.description}
                    onChange={(e) => onEditItemChange({ ...editItem, description: e.target.value })}
                    label="Popisek"
                    placeholder="Popisek"
                  />
                  {showInventoryDetails ? (
                    <TextInput
                      value={editItem.note}
                      onChange={(e) => onEditItemChange({ ...editItem, note: e.target.value })}
                      label="Poznámka k inventuře"
                      placeholder="Poznámka k inventuře"
                      multiline
                    />
                  ) : null}
                  <LocationPicker value={editItem.location} editMode={false} />
                  <QRCodeInput
                    value={editItem.qr}
                    onChange={(code) => onEditItemChange({ ...editItem, qr: code })}
                    editMode={false}
                  />
                  <PropertyRows item={editItem} />
                  <ItemAttachmentsSection ref={attachmentsRef} rmId={editItem.id} editMode={true} />
                  <div style={{ fontSize: 12, fontStyle: "italic", color: "var(--muted)" }}>ID {editItem.id}</div>
                </div>
              </>
            ) : null
          ) : (
            <>
              <div
                style={{
                  borderRadius: 14,
                  overflow: "hidden",
                  background: "var(--surface)",
                  border: "1px solid var(--line)",
                }}
              >
                <PictureInput value={item.image || ""} itemId={item.id} editMode={false} />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ fontWeight: 700, fontSize: 18, fontFamily: "var(--f-display)", color: "var(--fg)" }}>
                  {item.name}
                </div>
                {item.description ? (
                  <div style={{ fontSize: 13, color: "var(--muted)" }}>{item.description}</div>
                ) : null}
                {invCode ? (
                  <div style={{ fontSize: 12, color: "var(--muted)", fontFamily: "var(--f-body)" }}>{invCode}</div>
                ) : null}
              </div>

              {inventoryLayout ? (
                <>
                  <div
                    style={{
                      background: "var(--surface)",
                      border: "1px solid var(--line)",
                      borderRadius: 14,
                      padding: "12px 14px",
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    <InventoryStateSwitch
                      state={item.state}
                      onMarkFound={onMarkFound}
                      onMarkNotFound={onMarkNotFound}
                      onMove={onMove}
                    />
                    <LocationPicker value={item.location} label="Umístění" editMode={false} />
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--muted)" }}>
                      <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 16 }}>
                        schedule
                      </span>
                      {item.lastCheck
                        ? `Kontrola ${formatCheck(item.lastCheck)}${
                            resolveCheckedBy(item) ? ` · ${resolveCheckedBy(item)}` : ""
                          }`
                        : "Zatím nezkontrolováno"}
                    </div>
                    <PropertyRows item={item} />
                  </div>
                  <InlineNote value={item.note} onSave={onSaveNote} saving={noteSaving} />
                  <ItemAttachmentsSection ref={attachmentsRef} rmId={item.id} editMode={false} />
                  <button type="button" onClick={onEditModeChange} style={{ ...secBtn, width: "100%" }}>
                    <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 18 }}>
                      edit
                    </span>
                    Upravit údaje
                  </button>
                </>
              ) : (
                <>
                  <LocationPicker value={item.location} editMode={false} />
                  <QRCodeInput value={item.qr} editMode={false} />
                  <PropertyRows item={item} />
                  <ItemAttachmentsSection ref={attachmentsRef} rmId={item.id} editMode={false} />
                  <div style={{ fontSize: 12, fontStyle: "italic", color: "var(--muted)" }}>ID {item.id}</div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button type="button" onClick={onEditModeChange} style={secBtn}>
                        <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 18 }}>
                          edit
                        </span>
                        Upravit
                      </button>
                      <button type="button" onClick={onDuplicate} style={secBtn}>
                        <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 18 }}>
                          content_copy
                        </span>
                        Duplikovat
                      </button>
                    </div>
                    {typeof onDelete === "function" ? (
                      <button type="button" onClick={onDelete} style={dangerBtn}>
                        <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 18 }}>
                          delete
                        </span>
                        Smazat předmět
                      </button>
                    ) : null}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
