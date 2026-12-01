import { headers } from "next/headers";

const TOKEN_COOKIE = "auth_token";
const PRESENT_COOKIE = "auth_present";
const MAX_AGE = 86400;

const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 20;
/** @type {Map<string, { count: number, resetAt: number }>} */
const rateByIp = new Map();

function clientIp(request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function takeAuthAttempt(request) {
  if (process.env.NODE_ENV !== "production") return { ok: true };
  const ip = clientIp(request);
  const now = Date.now();
  let entry = rateByIp.get(ip);
  if (!entry || now >= entry.resetAt) {
    entry = { count: 0, resetAt: now + RATE_WINDOW_MS };
  }
  entry.count += 1;
  rateByIp.set(ip, entry);
  if (entry.count > RATE_MAX) {
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  return { ok: true };
}

function redirectWithCookies(location, cookieHeaders) {
  const responseHeaders = new Headers({ Location: location });
  for (const cookie of cookieHeaders) {
    responseHeaders.append("Set-Cookie", cookie);
  }
  return new Response(null, { status: 303, headers: responseHeaders });
}

function rateLimitedResponse(retryAfterSec) {
  return new Response("Too many auth attempts", {
    status: 429,
    headers: {
      "Retry-After": String(retryAfterSec),
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

async function secureFlag() {
  const headersList = await headers();
  const protocol = headersList.get("x-forwarded-proto") || "http";
  return protocol === "https" ? "Secure; " : "";
}

async function loginCookies(token) {
  const secure = await secureFlag();
  const encoded = encodeURIComponent(token);
  return [
    `${TOKEN_COOKIE}=${encoded}; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax; HttpOnly; ${secure}`,
    `${PRESENT_COOKIE}=1; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax; ${secure}`,
  ];
}

async function logoutCookies() {
  const secure = await secureFlag();
  return [
    `${TOKEN_COOKIE}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; HttpOnly; ${secure}`,
    `${PRESENT_COOKIE}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; ${secure}`,
  ];
}

async function readTokenFromBody(request) {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      const body = await request.json();
      return typeof body?.token === "string" ? body.token.trim() : "";
    } catch {
      return "";
    }
  }
  try {
    const form = await request.formData();
    const value = form.get("token");
    return typeof value === "string" ? value.trim() : "";
  } catch {
    return "";
  }
}

async function loginFromToken(request, token) {
  const limit = takeAuthAttempt(request);
  if (!limit.ok) return rateLimitedResponse(limit.retryAfterSec);
  if (!token) return redirectWithCookies("/error", []);
  return redirectWithCookies("/", await loginCookies(token));
}

export async function GET(request) {
  try {
    const token = new URL(request.url).searchParams.get("token")?.trim() || "";
    return await loginFromToken(request, token);
  } catch (error) {
    console.error("Auth GET error:", error);
    return redirectWithCookies("/error", []);
  }
}

export async function POST(request) {
  try {
    const token = await readTokenFromBody(request);
    return await loginFromToken(request, token);
  } catch (error) {
    console.error("Auth POST error:", error);
    return redirectWithCookies("/error", []);
  }
}

export async function DELETE() {
  try {
    const cookies = await logoutCookies();
    const responseHeaders = new Headers({ "Content-Type": "application/json" });
    for (const cookie of cookies) {
      responseHeaders.append("Set-Cookie", cookie);
    }
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: responseHeaders });
  } catch (error) {
    console.error("Auth DELETE error:", error);
    return new Response(JSON.stringify({ ok: false }), { status: 500 });
  }
}
