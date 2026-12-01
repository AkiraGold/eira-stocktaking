import { useEffect, useState } from "react";
import { fetchInventuraProgress, peekInventuraProgress } from "@/utils/inventuraProgressCache";

/**
 * Počty předmětů inventury podle stavu (pro Přehled).
 * Shares GET /events/{id}/progress with useRoomsProgress when buildingId is set.
 */
export function useInventuraProgress(eventId, buildingId) {
    const depsKey = `${eventId ?? ""}|${buildingId ?? ""}`;
    const cached = eventId ? peekInventuraProgress(eventId, buildingId ?? null) : null;

    const [progress, setProgress] = useState(() => ({
        loading: Boolean(eventId) && !cached,
        error: null,
        byState: cached?.byState || {},
        room: null,
    }));
    const [prevDepsKey, setPrevDepsKey] = useState(depsKey);

    if (depsKey !== prevDepsKey) {
        setPrevDepsKey(depsKey);
        if (!eventId) {
            setProgress({ loading: false, error: null, byState: {}, room: null });
        } else {
            const hit = peekInventuraProgress(eventId, buildingId ?? null);
            setProgress({
                loading: !hit,
                error: null,
                byState: hit?.byState || {},
                room: null,
            });
        }
    }

    useEffect(() => {
        if (!eventId) return undefined;
        let cancelled = false;
        (async () => {
            try {
                const data = await fetchInventuraProgress(eventId, buildingId ?? null);
                if (!cancelled) {
                    setProgress({ loading: false, error: null, byState: data.byState || {}, room: null });
                }
            } catch (error) {
                if (!cancelled) {
                    setProgress((p) => ({
                        loading: false,
                        error,
                        byState: p.byState || {},
                        room: null,
                    }));
                }
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [eventId, buildingId]);

    return progress;
}
