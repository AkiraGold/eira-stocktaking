const STORAGE_KEY = "scanListViewMode";
const VALID = new Set(["picture", "detailed"]);

/** Map legacy grid/compact onto picture. */
function normalize(v) {
    if (v === "detailed") return "detailed";
    if (VALID.has(v) || v === "grid" || v === "compact") return "picture";
    return "picture";
}

export function readScanListViewMode() {
    if (typeof window === "undefined") return "picture";
    try {
        return normalize(localStorage.getItem(STORAGE_KEY));
    } catch (_e) {
        return "picture";
    }
}
