import { clearAuthCookieHeaders, loginCookieHeaders } from "@/utils/authCookies";

const API_BASE_URL = (process.env.API_BASE_URL || "http://localhost:8080")
  .trim()
  .replace(/\/$/, "");
const EIRA_LOGIN_URL = `${API_BASE_URL}/eira/api/v1.0/login`;
const EIRA_USER_URL = `${API_BASE_URL}/eira/api/v1.0/inventory/user/current`;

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

function isSameOriginPost(request) {
  const host = request.headers.get("host");
  if (!host) return false;
  const check = (raw) => {
    if (!raw) return false;
    try {
      return new URL(raw).host === host;
    } catch {
      return false;
    }
  };
  if (check(request.headers.get("origin"))) return true;
  if (check(request.headers.get("referer"))) return true;
  return false;
}

function redirectWithCookies(location, cookieHeaders) {
  const responseHeaders = new Headers({ Location: location });
  for (const cookie of cookieHeaders) {
    responseHeaders.append("Set-Cookie", cookie);
  }
  return new Response(null, { status: 303, headers: responseHeaders });
}

function jsonWithCookies(status, body, cookieHeaders = []) {
  const responseHeaders = new Headers({ "Content-Type": "application/json", "Cache-Control": "no-store" });
  for (const cookie of cookieHeaders) {
    responseHeaders.append("Set-Cookie", cookie);
  }
  return new Response(JSON.stringify(body), { status, headers: responseHeaders });
}

function rateLimitedResponse(retryAfterSec, asJson) {
  if (asJson) {
    return jsonWithCookies(429, { ok: false, error: "Too many auth attempts" });
  }
  return new Response("Too many auth attempts", {
    status: 429,
    headers: {
      "Retry-After": String(retryAfterSec),
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

async function readAuthBody(request) {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      const body = await request.json();
      return {
        token: typeof body?.token === "string" ? body.token.trim() : "",
        login: typeof body?.login === "string" ? body.login.trim() : "",
        password: typeof body?.password === "string" ? body.password : "",
        wantsJson: true,
      };
    } catch {
      return { token: "", login: "", password: "", wantsJson: true };
    }
  }
  try {
    const form = await request.formData();
    const token = form.get("token");
    const login = form.get("login");
    const password = form.get("password");
    return {
      token: typeof token === "string" ? token.trim() : "",
      login: typeof login === "string" ? login.trim() : "",
      password: typeof password === "string" ? password : "",
      wantsJson: false,
    };
  } catch {
    return { token: "", login: "", password: "", wantsJson: false };
  }
}

async function tokenIsAcceptedByApi(token) {
  try {
    const upstream = await fetch(EIRA_USER_URL, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    });
    return upstream.ok;
  } catch {
    return false;
  }
}

async function loginFromToken(request, token, wantsJson) {
  const limit = takeAuthAttempt(request);
  if (!limit.ok) return rateLimitedResponse(limit.retryAfterSec, wantsJson);
  if (!token) {
    return wantsJson
      ? jsonWithCookies(400, { ok: false, error: "Token is required" })
      : redirectWithCookies("/login", []);
  }
  if (!(await tokenIsAcceptedByApi(token))) {
    return wantsJson
      ? jsonWithCookies(401, { ok: false, error: "Invalid or expired token" })
      : redirectWithCookies("/login", []);
  }
  const cookies = loginCookieHeaders(token, request);
  return wantsJson
    ? jsonWithCookies(200, { ok: true }, cookies)
    : redirectWithCookies("/", cookies);
}

async function loginFromCredentials(request, login, password, wantsJson) {
  const limit = takeAuthAttempt(request);
  if (!limit.ok) return rateLimitedResponse(limit.retryAfterSec, wantsJson);
  if (!login || !password) {
    return wantsJson
      ? jsonWithCookies(400, { ok: false, error: "Login and password are required" })
      : redirectWithCookies("/login", []);
  }

  let upstream;
  try {
    upstream = await fetch(EIRA_LOGIN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ login, password }),
      cache: "no-store",
    });
  } catch {
    return wantsJson
      ? jsonWithCookies(502, { ok: false, error: "Login service unavailable" })
      : redirectWithCookies("/login", []);
  }

  if (!upstream.ok) {
    return wantsJson
      ? jsonWithCookies(upstream.status === 403 ? 403 : 400, {
          ok: false,
          error: "Invalid login or password",
        })
      : redirectWithCookies("/login", []);
  }

  let data;
  try {
    data = await upstream.json();
  } catch {
    return wantsJson
      ? jsonWithCookies(502, { ok: false, error: "Invalid login response" })
      : redirectWithCookies("/login", []);
  }

  const token = typeof data?.logintoken === "string" ? data.logintoken.trim() : "";
  if (!token) {
    return wantsJson
      ? jsonWithCookies(502, { ok: false, error: "Invalid login response" })
      : redirectWithCookies("/login", []);
  }

  const cookies = loginCookieHeaders(token, request);
  return wantsJson
    ? jsonWithCookies(200, { ok: true }, cookies)
    : redirectWithCookies("/", cookies);
}

export async function GET(request) {
  try {
    const token = new URL(request.url).searchParams.get("token")?.trim() || "";
    return await loginFromToken(request, token, false);
  } catch (error) {
    console.error("Auth GET error:", error);
    return redirectWithCookies("/login", []);
  }
}

export async function POST(request) {
  try {
    if (!isSameOriginPost(request)) {
      return jsonWithCookies(403, { ok: false, error: "Forbidden" });
    }
    const { token, login, password, wantsJson } = await readAuthBody(request);
    if (login || password) {
      return await loginFromCredentials(request, login, password, wantsJson);
    }
    return await loginFromToken(request, token, wantsJson);
  } catch (error) {
    console.error("Auth POST error:", error);
    return redirectWithCookies("/login", []);
  }
}

export async function DELETE(request) {
  try {
    const cookies = clearAuthCookieHeaders(request);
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
