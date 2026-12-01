import { useCallback, useEffect, useState } from "react";
import {
    fetchInventuraProgress,
    peekInventuraProgress,
    patchInventuraProgressByState,
} from "@/utils/inventuraProgressCache";

function scopeKey(scope) {
    if (scope == null || scope === "") return "";
    if (typeof scope !== "object") return String(scope);
    return [
        scope.buildingId ?? "",
        scope.storeyId ?? "",
        scope.roomId ?? "",
        scope.scopeCounts ? "1" : "0",
    ].join("|");
}

export function useInventuraProgress(eventId, scope = null, refreshKey = 0) {
    const sk = scopeKey(scope);
    const depsKey = `${eventId ?? ""}|${sk}|${refreshKey}`;
    const cached = eventId ? peekInventuraProgress(eventId, scope) : null;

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
            const hit = refreshKey > 0 ? null : peekInventuraProgress(eventId, scope);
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
                const data = await fetchInventuraProgress(eventId, scope);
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
    }, [eventId, sk, refreshKey]);

    const applyStateDelta = useCallback(
        (fromState, toState) => {
            if (!eventId) return;
            const next = patchInventuraProgressByState(eventId, scope, fromState, toState);
            if (next?.byState) {
                setProgress((p) => ({ ...p, byState: next.byState }));
            }
        },
        [eventId, sk]
    );

    return { ...progress, applyStateDelta };
}
