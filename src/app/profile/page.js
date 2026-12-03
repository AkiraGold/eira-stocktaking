"use client";

import HeadingCard from "@/components/molecules/HeadingCard";
import { SettingsForm } from "@/components/organisms/SettingsForm";
import OfflineDataCard from "@/components/organisms/OfflineDataCard";
import DevModalsMenu from "@/components/organisms/DevModalsMenu";
import { clearCurrentUserCache, useCurrentUser } from "@/hooks/useCurrentUser";
import { useSelectedInventura } from "@/hooks/useSelectedInventura";
import { clearOfflineOnLogout } from "@/offline/offlineFetch";
import { useOfflineStatus } from "@/offline/useOfflineStatus";
import { clearAuthToken } from "@/utils/token";
import { SHOW_DEV_SETTINGS } from "@/utils/devFlags";
import { invalidateInventuraProgress } from "@/utils/inventuraProgressCache";

const iconBtnStyle = {
  width: 36,
  height: 36,
  borderRadius: 10,
  background: "var(--surface)",
  border: "1px solid var(--line)",
  color: "var(--fg)",
  display: "grid",
  placeItems: "center",
  boxSizing: "border-box",
  flex: "none",
  padding: 0,
  cursor: "pointer",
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

const labelStyle = {
  fontSize: 12,
  fontWeight: 600,
  color: "var(--muted)",
  margin: 0,
};

export default function ProfilePage() {
  const { user, loading } = useCurrentUser();
  const { selectedInventura } = useSelectedInventura();
  const { online } = useOfflineStatus();

  const handleLogout = async () => {
    await clearAuthToken();
    clearCurrentUserCache();
    invalidateInventuraProgress();
    try {
      localStorage.removeItem("selectedInventura");
      localStorage.removeItem("selectedLocation");
      localStorage.removeItem("baseItemsPage_location");
      for (const key of [...Object.keys(localStorage)]) {
        if (key.startsWith("pageState_")) localStorage.removeItem(key);
      }
    } catch (_e) {}
    try {
      await clearOfflineOnLogout();
    } catch (_e) {}
    window.location.assign("/login");
  };

  return (
    <div className="min-h-screen flex flex-col items-center" style={{ background: "var(--bg)" }}>
      <main
        className="flex flex-col container"
        style={{ width: "100%", padding: "1rem", gap: 14, boxSizing: "border-box" }}
      >
        <HeadingCard
          heading="Profil"
          trailing={
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                borderRadius: 10,
                padding: "0 10px",
                minHeight: 36,
                fontSize: 12,
                fontWeight: 700,
                background: online ? "var(--st-ok-bg)" : "var(--st-mv-bg)",
                color: online ? "var(--st-ok)" : "var(--st-mv)",
                border: `1px solid color-mix(in srgb, ${online ? "var(--st-ok)" : "var(--st-mv)"} 35%, var(--line))`,
              }}
            >
              <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 16 }}>
                {online ? "check_circle" : "warning"}
              </span>
              {online ? "Online" : "Bez signálu"}
            </span>
          }
        />

        <div style={surfaceCard}>
          <div style={labelStyle}>Účet</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span
              className="material-icons-round"
              aria-hidden="true"
              style={{ fontSize: 36, color: "var(--accent)", flexShrink: 0 }}
            >
              account_circle
            </span>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
              <span
                style={{
                  fontFamily: "var(--f-display)",
                  fontWeight: 700,
                  fontSize: 18,
                  color: "var(--fg)",
                  lineHeight: 1.2,
                }}
              >
                {loading ? "Načítání..." : user?.username || user?.name || "Uživatel"}
              </span>
              <span style={{ fontSize: 12, color: "var(--muted)" }}>
                {selectedInventura
                  ? selectedInventura.name || `Inventura #${selectedInventura.id}`
                  : "Není vybraná inventura"}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Odhlásit se"
              title="Odhlásit se"
              style={{ ...iconBtnStyle, color: "var(--danger)" }}
            >
              <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 18 }}>
                logout
              </span>
            </button>
          </div>
        </div>

        <div style={labelStyle}>Data v telefonu</div>
        <div style={surfaceCard}>
          <OfflineDataCard inventura={selectedInventura} />
        </div>

        <div style={labelStyle}>Nastavení</div>
        <SettingsForm layout="cards" />

        {SHOW_DEV_SETTINGS ? <DevModalsMenu /> : null}
      </main>
    </div>
  );
}
