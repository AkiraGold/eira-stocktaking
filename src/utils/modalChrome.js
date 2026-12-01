/** Shared tokens so modal bodies match Přehled / Profil surface chrome. */

export const modalLabelStyle = {
  fontSize: 12,
  fontWeight: 600,
  color: "var(--muted)",
  margin: 0,
};

export const modalHintStyle = {
  fontSize: 12,
  color: "var(--muted)",
  fontStyle: "italic",
  lineHeight: 1.4,
  margin: 0,
};

export const modalStack = {
  display: "flex",
  flexDirection: "column",
  gap: 14,
  width: "100%",
};

export const modalGroup = {
  display: "flex",
  flexDirection: "column",
  gap: 10,
  width: "100%",
};

export const modalActions = {
  display: "flex",
  flexDirection: "column",
  gap: 8,
  width: "100%",
  flexShrink: 0,
  paddingTop: 12,
  borderTop: "1px solid var(--line)",
};

export const modalChoiceRow = (selected) => ({
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "10px 12px",
  borderRadius: 12,
  border: selected ? "1px solid var(--accent)" : "1px solid var(--line)",
  background: selected ? "var(--accent-soft)" : "var(--surface)",
  cursor: "pointer",
  fontSize: 14,
  fontWeight: selected ? 700 : 500,
  color: "var(--fg)",
  textAlign: "left",
  width: "100%",
  boxSizing: "border-box",
});

export const modalPreviewCard = {
  borderRadius: 14,
  background: "var(--surface-2)",
  overflow: "hidden",
  display: "flex",
  flexDirection: "column",
  width: "100%",
};
