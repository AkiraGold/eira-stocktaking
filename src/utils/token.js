const TOKEN_KEY = "auth_token";
const PRESENT_KEY = "auth_present";

function readCookie(name) {
  if (typeof window === "undefined") return null;
  const cookies = document.cookie.split(";");
  for (const cookie of cookies) {
    const trimmed = cookie.trim();
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    if (trimmed.slice(0, eq) !== name) continue;
    const value = trimmed.slice(eq + 1);
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }
  return null;
}

/** Legacy readable token only (pre-HttpOnly). New logins use HttpOnly + proxy Bearer. */
function legacyReadableToken() {
  return readCookie(TOKEN_KEY);
}

export const getAuthToken = () => legacyReadableToken();

export const setAuthToken = async (token) => {
  if (typeof window === "undefined") return;
  const body = new URLSearchParams();
  body.set("token", token);
  const res = await fetch("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    credentials: "same-origin",
    redirect: "manual",
  });
  if (res.type === "opaqueredirect" || (res.status >= 300 && res.status < 400) || res.ok) {
    return;
  }
  throw new Error(`Auth failed (${res.status})`);
};

export const loginWithCredentials = async (login, password) => {
  if (typeof window === "undefined") return;
  const res = await fetch("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ login, password }),
    credentials: "same-origin",
  });
  let data = null;
  try {
    data = await res.json();
  } catch (_e) {}
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Přihlášení selhalo (${res.status})`);
  }
};

export const clearAuthToken = async () => {
  if (typeof window === "undefined") return;
  try {
    await fetch("/api/auth", { method: "DELETE", credentials: "same-origin" });
  } catch (_e) {}
  document.cookie = `${TOKEN_KEY}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  document.cookie = `${PRESENT_KEY}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
};

export const getAuthHeaders = () => {
  const headers = { "Content-Type": "application/json" };
  const legacy = legacyReadableToken();
  if (legacy) {
    headers.Authorization = `Bearer ${legacy}`;
  }
  return headers;
};

export const getAuthHeadersSafe = () => {
  try {
    return getAuthHeaders();
  } catch (_e) {
    return { "Content-Type": "application/json" };
  }
};

export const isAuthenticated = () => {
  if (typeof window === "undefined") return false;
  if (readCookie(PRESENT_KEY) === "1") return true;
  return !!legacyReadableToken();
};
