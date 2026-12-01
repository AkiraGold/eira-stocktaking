import { useState, useEffect } from "react";
import { getAuthHeadersSafe, isAuthenticated } from "@/utils/token";

let userCache = null;
let userInFlight = null;

export function clearCurrentUserCache() {
  userCache = null;
  userInFlight = null;
}

/** Shared current-user fetch for AuthGuard + hooks (dedupes parallel calls). */
export async function loadCurrentUser({ force = false } = {}) {
  if (!isAuthenticated()) return null;
  if (!force && userCache) return userCache;
  if (userInFlight) return userInFlight;

  userInFlight = (async () => {
    const response = await fetch("/api/user/current", {
      method: "GET",
      headers: getAuthHeadersSafe(),
      cache: "no-store",
    });
    if (!response.ok) {
      const errorText = await response.text();
      const err = new Error(`Failed to fetch current user - HTTP ${response.status}: ${errorText}`);
      err.status = response.status;
      throw err;
    }
    const data = await response.json();
    userCache = data;
    return data;
  })();

  try {
    return await userInFlight;
  } finally {
    userInFlight = null;
  }
}

export function useCurrentUser() {
  const [user, setUser] = useState(() => userCache);
  const [loading, setLoading] = useState(() => isAuthenticated() && !userCache);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isAuthenticated()) {
        if (!cancelled) setLoading(false);
        return;
      }
      if (userCache) {
        if (!cancelled) {
          setUser(userCache);
          setLoading(false);
        }
        return;
      }
      if (!cancelled) {
        setLoading(true);
        setError(null);
      }
      try {
        const userData = await loadCurrentUser();
        if (!cancelled) setUser(userData);
      } catch (err) {
        console.error("Error fetching current user:", err);
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { user, loading, error };
}
