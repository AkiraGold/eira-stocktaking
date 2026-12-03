const TOKEN_COOKIE = "auth_token";
const PRESENT_COOKIE = "auth_present";
const MAX_AGE = 86400;

export function secureFlagFromRequest(request) {
  const forwarded = request?.headers?.get?.("x-forwarded-proto");
  if (forwarded === "https") return "Secure; ";
  if (forwarded === "http") return "";
  try {
    if (request?.url && new URL(request.url).protocol === "https:") return "Secure; ";
  } catch {
    /* ignore */
  }
  return "";
}

export function loginCookieHeaders(token, request) {
  const secure = secureFlagFromRequest(request);
  const encoded = encodeURIComponent(token);
  return [
    `${TOKEN_COOKIE}=${encoded}; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax; HttpOnly; ${secure}`,
    `${PRESENT_COOKIE}=1; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax; ${secure}`,
  ];
}

export function clearAuthCookieHeaders(request) {
  const secure = secureFlagFromRequest(request);
  return [
    `${TOKEN_COOKIE}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; HttpOnly; ${secure}`,
    `${PRESENT_COOKIE}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; ${secure}`,
  ];
}
