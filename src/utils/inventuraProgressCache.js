import { getAuthHeadersSafe } from "@/utils/token";

/** Shared Přehled progress fetch — one HTTP call for inventura card + rooms. */
const cache = new Map();
const inflight = new Map();

function cacheKey(eventId, buildingId) {
    return `${eventId}|${buildingId ?? ""}`;
}

/**
 * @returns {Promise<{ byState: Record<string, number>, rooms: Array<{id:any,text:string,storeyId:any,storeyText:string,checked:number,total:number}> }>}
 */
export function fetchInventuraProgress(eventId, buildingId) {
    const key = cacheKey(eventId, buildingId);
    if (inflight.has(key)) return inflight.get(key);

    const promise = (async () => {
        const qs = buildingId != null && buildingId !== "" ? `?buildingId=${encodeURIComponent(buildingId)}` : "";
        const res = await fetch(`/api/events/${eventId}/progress${qs}`, {
            method: "GET",
            headers: getAuthHeadersSafe(),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        // Offline layer may return { message, offline: true } with 200 from a bad cache miss.
        if (data?.offline && !data?.byState) throw new Error(data.message || "offline");
        const payload = {
            byState: data?.byState && typeof data.byState === "object" ? data.byState : {},
            rooms: Array.isArray(data?.rooms) ? data.rooms : [],
        };
        cache.set(key, payload);
        return payload;
    })();

    inflight.set(key, promise);
    promise.finally(() => inflight.delete(key));
    return promise;
}

export function peekInventuraProgress(eventId, buildingId) {
    return cache.get(cacheKey(eventId, buildingId)) || null;
}

/** Call after scan/update so next Přehled visit refreshes. */
export function invalidateInventuraProgress(eventId) {
    if (eventId == null) {
        cache.clear();
        return;
    }
    const prefix = `${eventId}|`;
    for (const key of [...cache.keys()]) {
        if (key.startsWith(prefix) || key === String(eventId) + "|") cache.delete(key);
    }
}
