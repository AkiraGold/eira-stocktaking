import { getAuthHeadersSafe } from "@/utils/token";

const cache = new Map();
const inflight = new Map();
export const PROGRESS_FRESH_MS = 30_000;

export function isInventuraProgressFresh(entry) {
    return Boolean(entry?.ts && Date.now() - entry.ts < PROGRESS_FRESH_MS);
}

function normalizeScope(scope) {
    if (scope == null || scope === "") {
        return { buildingId: null, storeyId: null, roomId: null, scopeCounts: false };
    }
    if (typeof scope !== "object") {
        return {
            buildingId: scope,
            storeyId: null,
            roomId: null,
            scopeCounts: false,
        };
    }
    return {
        buildingId: scope.buildingId ?? null,
        storeyId: scope.storeyId ?? null,
        roomId: scope.roomId ?? null,
        scopeCounts: Boolean(scope.scopeCounts),
    };
}

function cacheKey(eventId, scope) {
    const s = normalizeScope(scope);
    return [
        eventId,
        s.buildingId ?? "",
        s.storeyId ?? "",
        s.roomId ?? "",
        s.scopeCounts ? "1" : "0",
    ].join("|");
}

function buildQuery(scope) {
    const s = normalizeScope(scope);
    const params = new URLSearchParams();
    if (s.buildingId != null && s.buildingId !== "") params.set("buildingId", String(s.buildingId));
    if (s.storeyId != null && s.storeyId !== "") params.set("storeyId", String(s.storeyId));
    if (s.roomId != null && s.roomId !== "") params.set("roomId", String(s.roomId));
    if (s.scopeCounts) params.set("scopeCounts", "true");
    const qs = params.toString();
    return qs ? `?${qs}` : "";
}

export function fetchInventuraProgress(eventId, scope, { force = false } = {}) {
    const key = cacheKey(eventId, scope);
    if (inflight.has(key)) return inflight.get(key);

    const hit = cache.get(key);
    if (!force && isInventuraProgressFresh(hit)) {
        return Promise.resolve(hit);
    }

    const empty = () => {
        const cached = cache.get(key);
        if (cached) return cached;
        return { byState: {}, rooms: [], ts: 0 };
    };

    const promise = (async () => {
        let res;
        try {
            res = await fetch(`/api/events/${eventId}/progress${buildQuery(scope)}`, {
                method: "GET",
                headers: getAuthHeadersSafe(),
            });
        } catch (_e) {
            return empty();
        }
        if (!res.ok) return empty();
        let data;
        try {
            data = await res.json();
        } catch (_e) {
            return empty();
        }
        if (data?.offline && !data?.byState) return empty();
        const payload = {
            byState: data?.byState && typeof data.byState === "object" ? data.byState : {},
            rooms: Array.isArray(data?.rooms) ? data.rooms : [],
            ts: Date.now(),
        };
        cache.set(key, payload);
        return payload;
    })();

    inflight.set(key, promise);
    promise.finally(() => inflight.delete(key));
    return promise;
}

export function peekInventuraProgress(eventId, scope) {
    return cache.get(cacheKey(eventId, scope)) || null;
}

export function invalidateInventuraProgress(eventId) {
    if (eventId == null) {
        cache.clear();
        return;
    }
    const prefix = `${eventId}|`;
    for (const key of [...cache.keys()]) {
        if (key.startsWith(prefix)) cache.delete(key);
    }
}

export function patchInventuraProgressByState(eventId, scope, fromState, toState) {
    const key = cacheKey(eventId, scope);
    const hit = cache.get(key);
    if (!hit?.byState) return null;
    const byState = { ...hit.byState };
    if (fromState) byState[fromState] = Math.max(0, (Number(byState[fromState]) || 0) - 1);
    if (toState) byState[toState] = (Number(byState[toState]) || 0) + 1;
    const next = { ...hit, byState, ts: Date.now() };
    cache.set(key, next);
    return next;
}
