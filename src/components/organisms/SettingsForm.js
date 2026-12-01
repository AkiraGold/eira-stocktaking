import React, { useEffect, useState } from "react";
import ButtonGroup from "../atoms/ButtonGroup";
import { useSettings } from "@/hooks/useSettings";
import { INVENTORY_DISPLAY_MODE } from "@/utils/inventoryStates";
import { SHOW_DEV_SETTINGS } from "@/utils/devFlags";
import { THEME } from "@/utils/theme";
import { isSimulatedOffline, setSimulatedOffline } from "@/offline/offlineFetch";
import { useOfflineStatus } from "@/offline/useOfflineStatus";

const yesNoOptions = [
  { value: false, label: "Ne", icon: "close" },
  { value: true, label: "Ano", icon: "check" },
];

const inventoryModeOptions = [
  { value: INVENTORY_DISPLAY_MODE.FULL, label: "Úplný", icon: "view_list" },
  { value: INVENTORY_DISPLAY_MODE.WORKFLOW, label: "Pracovní", icon: "task_alt" },
];

const themeOptions = [
  { value: THEME.SYSTEM, label: "Systém", icon: "contrast" },
  { value: THEME.LIGHT, label: "Světlý", icon: "light_mode" },
  { value: THEME.DARK, label: "Tmavý", icon: "dark_mode" },
];

const labelStyle = {
  fontSize: 12,
  fontWeight: 600,
  color: "var(--muted)",
  margin: 0,
};

const hintStyle = {
  fontSize: 12,
  color: "var(--muted)",
  fontStyle: "italic",
  lineHeight: 1.4,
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

const groupInner = {
  display: "flex",
  flexDirection: "column",
  gap: 10,
};

/** Nastavení na Profilu — ukládá se hned při změně. */
export function SettingsForm({ layout = "stack" } = {}) {
  const {
    inventoryDisplayMode,
    setInventoryDisplayMode,
    inventoryDisplayModeLocked,
    imageDebugDelayEnabled,
    setImageDebugDelayEnabled,
    imageDebugDelayMs,
    setImageDebugDelayMs,
    itemsPerPage,
    setItemsPerPage,
    scanAutoMarkFound,
    setScanAutoMarkFound,
    scanFeedback,
    setScanFeedback,
    theme,
    setTheme,
  } = useSettings();
  const { online } = useOfflineStatus();
  const [simulateOffline, setSimulateOffline] = useState(false);

  useEffect(() => {
    if (!SHOW_DEV_SETTINGS) return;
    setSimulateOffline(isSimulatedOffline());
  }, [online]);

  const cards = layout === "cards";
  const wrap = (key, node) =>
    cards ? (
      <div key={key} style={surfaceCard}>
        {node}
      </div>
    ) : (
      <div key={key} style={groupInner}>
        {node}
      </div>
    );

  const groups = [
    wrap(
      "theme",
      <>
        <div style={labelStyle}>Vzhled</div>
        <ButtonGroup
          options={themeOptions}
          value={theme}
          onChange={setTheme}
          iconPosition="left"
          orientation="horizontal"
        />
        <div style={hintStyle}>Systém: podle telefonu. Světlý / Tmavý: vynutí režim v aplikaci.</div>
      </>
    ),
    wrap(
      "mode",
      <>
        <div style={labelStyle}>Režim inventury</div>
        {inventoryDisplayModeLocked ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 12px",
              borderRadius: 12,
              background: "var(--accent-soft)",
              fontSize: 14,
              color: "var(--fg)",
            }}
          >
            <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 20, color: "var(--accent)" }}>
              lock
            </span>
            <span>
              <b>{inventoryDisplayMode === INVENTORY_DISPLAY_MODE.WORKFLOW ? "Pracovní" : "Úplný"}</b>
              {" · určuje vybraná inventura v EIRA"}
            </span>
          </div>
        ) : (
          <ButtonGroup
            options={inventoryModeOptions}
            value={inventoryDisplayMode}
            onChange={setInventoryDisplayMode}
            iconPosition="left"
            orientation="horizontal"
          />
        )}
        <div style={hintStyle}>
          Úplný: vše včetně položek ve stavu Nezkontrolováno. Pracovní: tyto položky se v seznamu nezobrazují a ve
          filtru stavu nejsou k dispozici.
        </div>
      </>
    ),
    wrap(
      "scan-auto",
      <>
        <div style={labelStyle}>Po skenu rovnou označit jako nalezeno</div>
        <ButtonGroup
          options={yesNoOptions}
          value={scanAutoMarkFound}
          onChange={setScanAutoMarkFound}
          iconPosition="left"
          orientation="horizontal"
        />
        <div style={hintStyle}>
          Ano: předmět ze správné místnosti se po naskenování označí sám a lze to vrátit zpět. Ne: nález potvrdíte
          tlačítkem. Přesun a předmět mimo inventuru se potvrzují vždy.
        </div>
      </>
    ),
    wrap(
      "scan-feedback",
      <>
        <div style={labelStyle}>Zvuk a vibrace při skenu</div>
        <ButtonGroup
          options={yesNoOptions}
          value={scanFeedback}
          onChange={setScanFeedback}
          iconPosition="left"
          orientation="horizontal"
        />
      </>
    ),
    wrap(
      "page-size",
      <>
        <div style={labelStyle}>Počet položek na stránku</div>
        <ButtonGroup
          options={[
            { value: 10, label: "10" },
            { value: 20, label: "20" },
            { value: 30, label: "30" },
            { value: 50, label: "50" },
          ]}
          value={itemsPerPage}
          onChange={setItemsPerPage}
          iconPosition="left"
          orientation="horizontal"
        />
        <div style={hintStyle}>Ovlivní stránkování seznamů (inventury, položky, vyhledávání majetku).</div>
      </>
    ),
  ];

  if (SHOW_DEV_SETTINGS) {
    groups.push(
      wrap(
        "dev-offline",
        <>
          <div style={labelStyle}>Dev: Simulovat výpadek signálu</div>
          <ButtonGroup
            options={yesNoOptions}
            value={simulateOffline}
            onChange={(value) => {
              setSimulateOffline(value);
              setSimulatedOffline(value);
            }}
            iconPosition="left"
            orientation="horizontal"
          />
          <div style={hintStyle}>
            Vynutí offline cestu (fronta, lokální feed) i při síti. Stav nahoře se přepne hned.
          </div>
        </>
      )
    );
    groups.push(
      wrap(
        "dev-image",
        <>
          <div style={labelStyle}>Dev: Zpomalení načítání obrázků</div>
          <ButtonGroup
            options={yesNoOptions}
            value={imageDebugDelayEnabled}
            onChange={setImageDebugDelayEnabled}
            iconPosition="left"
            orientation="horizontal"
          />
          {imageDebugDelayEnabled && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <input
                type="range"
                min={0}
                max={3000}
                step={100}
                value={imageDebugDelayMs}
                onChange={(e) => setImageDebugDelayMs(Number(e.target.value))}
              />
              <div style={{ fontSize: 12, color: "var(--muted)" }}>Zpoždění: {imageDebugDelayMs} ms</div>
            </div>
          )}
          <div style={hintStyle}>Používá se pro testování skeleton/no-image stavů.</div>
        </>
      )
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, width: "100%" }}>
      {groups}
    </div>
  );
}
