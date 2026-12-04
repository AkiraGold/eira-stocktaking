import { useEffect, useState } from "react";
import {
    fetchInventuraProgress,
    peekInventuraProgress,
    isInventuraProgressFresh,
} from "@/utils/inventuraProgressCache";

/**
 * Postup po místnostech jedné budovy pro Přehled.
 * Same /events/{id}/progress?buildingId= as inventura card (shared in-flight/cache).
 */
export function useRoomsProgress(eventId, buildingId, workflow) {
    const depsKey = `${eventId ?? ""}|${buildingId ?? ""}|${workflow ? 1 : 0}`;
    const cached = eventId && buildingId ? peekInventuraProgress(eventId, buildingId) : null;

    const mapRooms = (rooms) => {
        const list = Array.isArray(rooms) ? rooms : [];
        return list
            .filter((r) => (workflow ? Number(r.checked) > 0 : Number(r.total) > 0))
            .map((r) =>
                workflow
                    ? { ...r, total: null }
                    : { ...r, checked: Number(r.checked) || 0, total: Number(r.total) || 0 }
            );
    };

    const [state, setState] = useState(() => ({
        loading: Boolean(eventId && buildingId) && !cached,
        rooms: cached ? mapRooms(cached.rooms) : [],
        error: null,
    }));
    const [prevDepsKey, setPrevDepsKey] = useState(depsKey);

    if (depsKey !== prevDepsKey) {
        setPrevDepsKey(depsKey);
        if (!eventId || !buildingId) {
            setState({ loading: false, rooms: [], error: null });
        } else {
            const hit = peekInventuraProgress(eventId, buildingId);
            setState({
                loading: !hit,
                rooms: hit ? mapRooms(hit.rooms) : [],
                error: null,
            });
        }
    }

    useEffect(() => {
        if (!eventId || !buildingId) return undefined;
        let cancelled = false;
        (async () => {
            try {
                const data = await fetchInventuraProgress(eventId, buildingId);
                if (!cancelled) {
                    setState({ loading: false, rooms: mapRooms(data.rooms), error: null });
                }
            } catch (error) {
                if (!cancelled) {
                    setState((s) => ({ loading: false, rooms: s.rooms, error }));
                }
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [eventId, buildingId, workflow]);

    useEffect(() => {
        if (!eventId || !buildingId) return undefined;
        const onVisibility = () => {
            if (document.visibilityState !== "visible") return;
            const hit = peekInventuraProgress(eventId, buildingId);
            if (isInventuraProgressFresh(hit)) return;
            void fetchInventuraProgress(eventId, buildingId, { force: true })
                .then((data) => {
                    setState({ loading: false, rooms: mapRooms(data.rooms), error: null });
                })
                .catch(() => {});
        };
        document.addEventListener("visibilitychange", onVisibility);
        return () => document.removeEventListener("visibilitychange", onVisibility);
    }, [eventId, buildingId, workflow]);

    return state;
}
