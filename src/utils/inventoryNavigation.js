/**
 * Contextual navigation: pass returnTo on cross-screen links so back/save
 * returns to where the user came from.
 */

import { INVENTORY_STATES } from "@/utils/inventoryStates";

export const HOME_PATH = "/";

/** Main menu — přidat / propojit před aktivní inventurou → Nezkontrolováno */
export const MAIN_MENU_NEW_ITEM_PATH = "/newItem";
export const MAIN_MENU_LINK_ITEM_PATH = "/linkItem";

const MAIN_MENU_ADD_PATHS = [MAIN_MENU_NEW_ITEM_PATH, MAIN_MENU_LINK_ITEM_PATH];

export function isMainMenuAddPath(pathname) {
  if (!pathname) return false;
  return MAIN_MENU_ADD_PATHS.some(
    (p) => pathname === p || pathname.endsWith(p)
  );
}

/** Create or link: main menu → Nezkontrolováno, inventura routes → Nový */
export function resolveAddToInventuraState(pathname) {
  return isMainMenuAddPath(pathname)
    ? INVENTORY_STATES.UNCHECKED
    : INVENTORY_STATES.NEW;
}

export function stocktakingListPath(stocktakingId) {
  return `/stocktakingList/${stocktakingId}`;
}

export function scanPath(stocktakingId) {
  return `/stocktakingList/${stocktakingId}/scan`;
}

const ALLOWED_RETURN_PREFIXES = [
  HOME_PATH,
  "/stocktakingList",
  "/base-items",
  "/itemList",
  "/profile",
  "/newItem",
  "/linkItem",
];

/** Only same-app relative paths — blocks //evil, https://…, javascript:… */
export function sanitizeReturnTo(returnTo, fallback = HOME_PATH) {
  if (returnTo == null || returnTo === "") return fallback;
  const raw = String(returnTo).trim();
  if (!raw.startsWith("/") || raw.startsWith("//")) return fallback;
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) return fallback;
  const pathOnly = raw.split(/[?#]/, 1)[0];
  const allowed = ALLOWED_RETURN_PREFIXES.some((prefix) => {
    if (prefix === HOME_PATH) return pathOnly === HOME_PATH;
    return pathOnly === prefix || pathOnly.startsWith(`${prefix}/`);
  });
  return allowed ? raw : fallback;
}

function withReturnTo(path, returnTo) {
  const safe = sanitizeReturnTo(returnTo, "");
  if (!safe) return path;
  const params = new URLSearchParams();
  params.set("returnTo", safe);
  return `${path}?${params.toString()}`;
}

function buildFormPageUrl(path, { returnTo, qr } = {}) {
  const params = new URLSearchParams();
  const safe = sanitizeReturnTo(returnTo, "");
  if (safe) params.set("returnTo", safe);
  if (qr) params.set("qr", String(qr).trim());
  const q = params.toString();
  return q ? `${path}?${q}` : path;
}

export function stocktakingNewItemPath(stocktakingId) {
  return `/stocktakingList/${stocktakingId}/new`;
}

export function stocktakingLinkItemPath(stocktakingId) {
  return `/stocktakingList/${stocktakingId}/link`;
}

export function buildStocktakingListUrl(stocktakingId, { returnTo } = {}) {
  return withReturnTo(stocktakingListPath(stocktakingId), returnTo);
}

export function buildScanUrl(stocktakingId, { returnTo } = {}) {
  return withReturnTo(scanPath(stocktakingId), returnTo);
}

export function buildStocktakingItemUrl(stocktakingId, itemId, { returnTo, edit = false } = {}) {
  const params = new URLSearchParams();
  if (edit) params.set("edit", "1");
  const safe = sanitizeReturnTo(returnTo, "");
  if (safe) params.set("returnTo", safe);
  const q = params.toString();
  return `/stocktakingList/${stocktakingId}/${itemId}${q ? `?${q}` : ""}`;
}

/** Main menu create → /newItem (Nezkontrolováno) */
export function buildNewItemUrl({ returnTo, qr } = {}) {
  return buildFormPageUrl(MAIN_MENU_NEW_ITEM_PATH, { returnTo, qr });
}

/** Inventura list / scan create → /stocktakingList/{id}/new (Nový) */
export function buildStocktakingNewItemUrl(stocktakingId, { returnTo, qr } = {}) {
  return buildFormPageUrl(stocktakingNewItemPath(stocktakingId), { returnTo, qr });
}

/** Propojení existujícího předmětu se od kroku 4 dělá na obrazovce Majetek. */
export const ASSETS_PATH = "/base-items";

export function buildBaseItemUrl(itemId, { returnTo = ASSETS_PATH, edit = false } = {}) {
  const params = new URLSearchParams();
  if (edit) params.set("edit", "1");
  const safe = sanitizeReturnTo(returnTo, "");
  if (safe) params.set("returnTo", safe);
  const q = params.toString();
  return `/itemList/${itemId}${q ? `?${q}` : ""}`;
}

/** Dříve /linkItem; nyní obrazovka Majetek (hledání + Přidat do inventury). */
export function buildLinkItemUrl(_opts = {}) {
  return ASSETS_PATH;
}

/** Inventura list / scan link → /stocktakingList/{id}/link (Nový) */
export function buildStocktakingLinkItemUrl(_stocktakingId, _opts = {}) {
  return ASSETS_PATH;
}

export function resolveScreenReturnTo(searchParams, fallback = HOME_PATH) {
  return sanitizeReturnTo(searchParams?.get?.("returnTo"), fallback);
}

export function isHomeReturnTo(returnTo) {
  const path = sanitizeReturnTo(returnTo, HOME_PATH);
  return path === HOME_PATH || path === "";
}

export function backIconForReturnTo(returnTo) {
  return isHomeReturnTo(returnTo) ? "home" : "arrow_back";
}

export function headingBackAction(returnTo, { title = "Zpět" } = {}) {
  const href = sanitizeReturnTo(returnTo, HOME_PATH);
  return {
    icon: backIconForReturnTo(href),
    href,
    title,
  };
}
