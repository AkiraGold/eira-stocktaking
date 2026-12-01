function env(name) {
  const v = process.env[name];
  return typeof v === "string" && v.trim() ? v.trim() : "";
}

function normalizeHex(value) {
  if (!value) return "";
  const v = value.startsWith("#") ? value : `#${value}`;
  return /^#[0-9A-Fa-f]{6}$/.test(v) ? v : "";
}

export function resolveBrandTheme() {
  return {
    accent: normalizeHex(env("THEME_ACCENT")) || undefined,
    accentInk: normalizeHex(env("THEME_ACCENT_INK")) || undefined,
    ink: normalizeHex(env("THEME_INK")) || undefined,
    accentSoft: normalizeHex(env("THEME_ACCENT_SOFT")) || undefined,
  };
}

export function brandThemeStyle(theme = resolveBrandTheme()) {
  const style = {};
  if (theme.accent) style["--accent"] = theme.accent;
  if (theme.accentInk) style["--accent-ink"] = theme.accentInk;
  if (theme.ink) style["--ink-soft"] = theme.ink;
  if (theme.accentSoft) style["--accent-soft"] = theme.accentSoft;
  return Object.keys(style).length ? style : undefined;
}
