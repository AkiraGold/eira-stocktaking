"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSelectedInventura } from "@/hooks/useSelectedInventura";
import {
  CLOSED_INVENTURA_MESSAGE,
  isInventuraActive,
} from "@/utils/inventuraEventStates";
import { getInventuraRouteRequirement } from "@/utils/inventuraRoutePolicy";

function LoadingScreen() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--surface-2)",
      }}
    >
      <div style={{ fontSize: "1rem", color: "var(--muted)" }}>Loading...</div>
    </div>
  );
}

function BlockScreen({ title, message }) {
  return (
    <div
      style={{
        width: "100%",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        padding: "2rem",
        textAlign: "center",
        background: "var(--surface-2)",
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontSize: 40 }}>🔒</div>
      <div style={{ fontWeight: 700, fontSize: "1.1rem", color: "var(--fg)" }}>{title}</div>
      <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.5, maxWidth: 360, margin: 0 }}>
        {message}
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", maxWidth: 280 }}>
        <Link
          href="/stocktakingList"
          style={{
            padding: "12px 20px",
            borderRadius: 12,
            background: "var(--ink-soft)",
            color: "var(--on-ink)",
            textDecoration: "none",
            fontWeight: 600,
            fontSize: 13,
            textAlign: "center",
          }}
        >
          Seznam inventur
        </Link>
        <Link
          href="/base-items"
          style={{
            padding: "12px 20px",
            borderRadius: 12,
            background: "var(--surface)",
            color: "var(--fg)",
            border: "1px solid var(--line)",
            textDecoration: "none",
            fontWeight: 600,
            fontSize: 13,
            textAlign: "center",
          }}
        >
          Procházet majetek
        </Link>
      </div>
    </div>
  );
}

export default function InventuraGuard({ children }) {
  const pathname = usePathname();
  const { selectedInventura, ready } = useSelectedInventura();
  const requirement = getInventuraRouteRequirement(pathname);

  if (!requirement.required) {
    return children;
  }

  if (!ready) {
    return <LoadingScreen />;
  }

  if (!selectedInventura?.id) {
    return (
      <BlockScreen
        title="Inventura není vybrána"
        message="Tato obrazovka patří k inventuře. Vyberte aktivní inventuru (Zahájený), nebo otevřete Majetek — evidence funguje i bez inventury."
      />
    );
  }

  if (!isInventuraActive(selectedInventura)) {
    return (
      <BlockScreen
        title="Inventura není aktivní"
        message={CLOSED_INVENTURA_MESSAGE}
      />
    );
  }

  if (
    requirement.stocktakingId != null &&
    Number(selectedInventura.id) !== Number(requirement.stocktakingId)
  ) {
    return (
      <BlockScreen
        title="Jiná inventura je vybrána"
        message="Tato stránka patří k jiné inventuře. Vyberte správnou inventuru v seznamu."
      />
    );
  }

  return children;
}
