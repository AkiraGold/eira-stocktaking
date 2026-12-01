function env(name) {
  const v = process.env[name];
  return typeof v === "string" && v.trim() ? v.trim() : "";
}

function normalizeHex(value) {
  if (!value) return "";
  const v = value.startsWith("#") ? value : `#${value}`;
  return /^#[0-9A-Fa-f]{6}$/.test(v) ? v : "";
}

function decls(map) {
  return Object.entries(map)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}:${v}`)
    .join(";");
}

export function resolveBrandTheme() {
  return {
    accent: normalizeHex(env("THEME_ACCENT")) || undefined,
    accentInk: normalizeHex(env("THEME_ACCENT_INK")) || undefined,
    ink: normalizeHex(env("THEME_INK")) || undefined,
    accentSoft: normalizeHex(env("THEME_ACCENT_SOFT")) || undefined,
  };
}

/**
 * Brand CSS that keeps light ICUK (etc.) tokens in light mode and
 * dark-readable soft/ink variants in dark mode.
 * Inline styles on <html> would override prefers-color-scheme — use a <style> tag.
 */
export function brandThemeCss(theme = resolveBrandTheme()) {
  const light = decls({
    "--accent": theme.accent,
    "--accent-ink": theme.accentInk,
    "--ink-soft": theme.ink,
    "--accent-soft": theme.accentSoft,
  });
  if (!light) return "";

  // Keep soft dark enough that bright brand accents (e.g. ICUK yellow) still pop,
  // but tinted enough to read as a chip against --bg / --surface.
  const darkSoft = theme.accent
    ? `color-mix(in srgb, ${theme.accent} 16%, #1c2420)`
    : theme.accentSoft
      ? `color-mix(in srgb, ${theme.accentSoft} 28%, #1c2420)`
      : undefined;
  const dark = decls({
    "--accent": theme.accent,
    "--accent-ink": theme.accentInk,
    // Light-theme ink (#353535) is for near-black chrome; leave dark --ink-soft alone.
    "--accent-soft": darkSoft,
  });

  return [
    light ? `:root{${light}}` : "",
    dark
      ? `@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${dark}}}`
      : "",
    dark ? `:root[data-theme="dark"]{${dark}}` : "",
  ]
    .filter(Boolean)
    .join("");
}
