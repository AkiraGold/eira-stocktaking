/**
 * Inventura-scoped routes need Zahájený selection.
 * Home, majetek browse, picker, and profile stay open without it.
 */
const EXEMPT_EXACT_PATHS = new Set([
  "/",
  "/stocktakingList",
  "/profile",
  "/login",
  "/error",
  "/offline",
  "/unavailable",
]);

const EXEMPT_PREFIXES = ["/base-items", "/itemList"];

const STOCKTAKING_ID_PATH = /^\/stocktakingList\/(\d+)(?:\/|$)/;

function isExemptPath(pathname) {
  if (!pathname) return true;
  if (EXEMPT_EXACT_PATHS.has(pathname)) return true;
  return EXEMPT_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/**
 * @returns {{ required: false } | { required: true, stocktakingId: number | null }}
 */
export function getInventuraRouteRequirement(pathname) {
  if (isExemptPath(pathname)) {
    return { required: false };
  }

  const stocktakingMatch = pathname.match(STOCKTAKING_ID_PATH);
  if (stocktakingMatch) {
    const stocktakingId = Number.parseInt(stocktakingMatch[1], 10);
    return {
      required: true,
      stocktakingId: Number.isFinite(stocktakingId) ? stocktakingId : null,
    };
  }

  return { required: true, stocktakingId: null };
}
