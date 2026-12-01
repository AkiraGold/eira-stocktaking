import { useState, useEffect } from "react";

/**
 * Persist page UI state. If `initialState._v` is set and saved `_v` differs,
 * re-apply matching keys from initialState (used to roll forward defaults like viewMode).
 */
export function usePageState(pageKey, initialState = {}) {
  const [state, setState] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(`pageState_${pageKey}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const merged = { ...initialState, ...parsed };
          if (initialState._v != null && parsed._v !== initialState._v) {
            if (Object.prototype.hasOwnProperty.call(initialState, "viewMode")) {
              merged.viewMode = initialState.viewMode;
            }
            merged._v = initialState._v;
          }
          // Legacy mode names → small picture default
          if (merged.viewMode === "grid" || merged.viewMode === "compact") {
            merged.viewMode = "picture";
          }
          return merged;
        } catch (e) {
          console.warn("Failed to parse saved state:", e);
        }
      }
    }
    return initialState;
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(`pageState_${pageKey}`, JSON.stringify(state));
    }
  }, [pageKey, state]);

  const updateState = (updates) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  const resetState = () => {
    setState(initialState);
    if (typeof window !== "undefined") {
      localStorage.removeItem(`pageState_${pageKey}`);
    }
  };

  return [state, updateState, resetState];
}
