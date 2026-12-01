const API_BASE_URL = (process.env.API_BASE_URL || "http://localhost:8080")
  .trim()
  .replace(/\/$/, "");

const API_INVENTORY_PREFIX = (
  process.env.API_INVENTORY_PREFIX || "/eira/api/v1.0/inventory"
)
  .trim()
  .replace(/\/$/, "");

function buildTargetUrl(baseUrl, pathSegments, requestUrl) {
  const joinedPath = (pathSegments || []).join("/");
  const incomingUrl = new URL(requestUrl);
  const targetUrl = new URL(
    `${baseUrl}${API_INVENTORY_PREFIX}/${joinedPath}${incomingUrl.search}`
  );
  return targetUrl.toString();
}

function buildForwardHeaders(requestHeaders) {
  const headers = new Headers(requestHeaders);
  headers.delete("host");
  headers.delete("content-length");

  // Keep proxy auth behavior consistent for all callers (fetch, img, etc.).
  // If Authorization is missing but auth_token cookie exists, promote it.
  if (!headers.get("authorization")) {
    const cookieHeader = headers.get("cookie") || "";
    const tokenCookie = cookieHeader
      .split(";")
      .map((c) => c.trim())
      .find((c) => c.startsWith("auth_token="));
    if (tokenCookie) {
      const raw = tokenCookie.slice("auth_token=".length);
      let token = raw;
      try {
        token = decodeURIComponent(raw);
      } catch {
        token = raw;
      }
      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }
    }
  }
  return headers;
}

function buildExpiredAuthCookieHeaders() {
  return [
    "auth_token=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; HttpOnly",
    "auth_present=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax",
  ];
}

async function proxy(request, context) {
  try {
    const params = await context?.params;
    const pathSegments = params?.path;
    const targetUrl = buildTargetUrl(API_BASE_URL, pathSegments, request.url);

    const method = request.method;
    const hasBody = method !== "GET" && method !== "HEAD";
    const headers = buildForwardHeaders(request.headers);

    const upstreamResponse = await fetch(targetUrl, {
      method,
      headers,
      body: hasBody ? await request.text() : undefined,
      cache: "no-store",
    });

    const responseHeaders = new Headers(upstreamResponse.headers);
    responseHeaders.delete("content-encoding");
    responseHeaders.delete("content-length");

    // If backend rejects token, clear client auth cookie so UI exits quickly.
    if (upstreamResponse.status === 401) {
      for (const cookie of buildExpiredAuthCookieHeaders()) {
        responseHeaders.append("Set-Cookie", cookie);
      }
    }

    return new Response(upstreamResponse.body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("Proxy request failed:", error instanceof Error ? error.message : error);
    return Response.json({ error: "Proxy request failed" }, { status: 502 });
  }
}

export async function GET(request, context) {
  return proxy(request, context);
}

export async function POST(request, context) {
  return proxy(request, context);
}

export async function PUT(request, context) {
  return proxy(request, context);
}

export async function PATCH(request, context) {
  return proxy(request, context);
}

export async function DELETE(request, context) {
  return proxy(request, context);
}
