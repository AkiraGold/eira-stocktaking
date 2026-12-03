"use client";
import { useEffect, useState } from "react";
import { isAuthenticated, setAuthToken, loginWithCredentials } from "@/utils/token";
import { useRouter } from "next/navigation";
import Button from "@/components/atoms/Button";
import TextInput from "@/components/atoms/TextInput";
import CardContainer from "@/components/atoms/CardContainer";
import { SHOW_DEV_SETTINGS } from "@/utils/devFlags";

const BASE_COOLDOWN_MS = 10_000;
const ATTEMPTS_KEY = "login_auth_attempts";

function readAttemptCount() {
  try {
    return Math.max(0, Number(sessionStorage.getItem(ATTEMPTS_KEY)) || 0);
  } catch (_e) {
    return 0;
  }
}

function bumpAttemptCount() {
  const next = readAttemptCount() + 1;
  try {
    sessionStorage.setItem(ATTEMPTS_KEY, String(next));
  } catch (_e) {}
  return next;
}

function cooldownMsForAttempt(attemptCount) {
  return BASE_COOLDOWN_MS * attemptCount;
}

export default function LoginPage() {
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState("login");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const router = useRouter();
  const rateLimit = !SHOW_DEV_SETTINGS;

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace("/");
      return;
    }
    setReady(true);
  }, [router]);

  useEffect(() => {
    if (!rateLimit || cooldownUntil <= Date.now()) return undefined;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [cooldownUntil, rateLimit]);

  const cooldownLeft = rateLimit ? Math.max(0, Math.ceil((cooldownUntil - now) / 1000)) : 0;
  const loginBlocked = busy || !login.trim() || !password || cooldownLeft > 0;
  const tokenBlocked = busy || !token.trim() || cooldownLeft > 0;

  const beginAttempt = () => {
    if (!rateLimit) return true;
    if (cooldownLeft > 0) return false;
    const attempt = bumpAttemptCount();
    setCooldownUntil(Date.now() + cooldownMsForAttempt(attempt));
    setNow(Date.now());
    return true;
  };

  const handleLogin = async () => {
    if (loginBlocked || !beginAttempt()) return;
    setFormError("");
    setBusy(true);
    try {
      await loginWithCredentials(login.trim(), password);
      window.location.assign("/");
    } catch (error) {
      setFormError(error?.message || "Přihlášení selhalo");
      setBusy(false);
    }
  };

  const handleSetToken = async () => {
    if (tokenBlocked || !beginAttempt()) return;
    setFormError("");
    setBusy(true);
    try {
      await setAuthToken(token.trim());
      window.location.assign("/");
    } catch (error) {
      setFormError(error?.message || "Token se nepodařilo nastavit");
      setBusy(false);
    }
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <div style={{ fontSize: "1rem", color: "var(--muted)" }}>Načítám…</div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4"
      style={{ background: "var(--bg)" }}
    >
      <div style={{ width: "100%", maxWidth: 420 }}>
        <h1
          style={{
            margin: 0,
            fontSize: 28,
            fontWeight: 800,
            color: "var(--fg)",
            fontFamily: "var(--f-display)",
            letterSpacing: "-0.02em",
            lineHeight: 1.15,
          }}
        >
          Přihlášení
        </h1>
        <p style={{ margin: "2px 0 20px", color: "var(--muted)", fontSize: 15, lineHeight: 1.2 }}>
          EIRA inventarizace
        </p>

        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <Button
            type="button"
            variant={mode === "login" ? undefined : "secondary"}
            onClick={() => {
              setMode("login");
              setFormError("");
            }}
            style={{ flex: 1, border: "none" }}
          >
            Účet
          </Button>
          <Button
            type="button"
            variant={mode === "token" ? undefined : "secondary"}
            onClick={() => {
              setMode("token");
              setFormError("");
            }}
            style={{ flex: 1, border: "none" }}
          >
            Token
          </Button>
        </div>

        {mode === "login" ? (
          <CardContainer className="mb-4">
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <TextInput
                label="Login"
                autoComplete="username"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleLogin();
                }}
              />
              <TextInput
                label="Heslo"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleLogin();
                }}
              />
              <Button
                onClick={handleLogin}
                disabled={loginBlocked}
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  borderRadius: "0.5rem",
                  border: "none",
                  marginTop: 4,
                }}
              >
                {busy ? "Přihlašuji…" : cooldownLeft > 0 ? `${cooldownLeft}s` : "Přihlásit"}
              </Button>
            </div>
            {formError ? (
              <p className="text-xs mt-2" style={{ color: "var(--danger)" }}>
                {formError}
              </p>
            ) : null}
            {rateLimit && cooldownLeft > 0 ? (
              <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>
                Další pokus za {cooldownLeft}s
              </p>
            ) : null}
          </CardContainer>
        ) : (
          <CardContainer className="mb-4">
            <p className="text-sm mb-3" style={{ color: "var(--muted)" }}>
              Přístupový token
            </p>
            <div className="flex gap-2">
              <TextInput
                label="Token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleSetToken();
                }}
              />
              <Button
                onClick={handleSetToken}
                disabled={tokenBlocked}
                style={{
                  flex: "none",
                  padding: "0.75rem",
                  borderRadius: "0.5rem",
                  alignSelf: "flex-end",
                  border: "none",
                }}
              >
                {busy ? "…" : cooldownLeft > 0 ? `${cooldownLeft}s` : "Vstoupit"}
              </Button>
            </div>
            {formError ? (
              <p className="text-xs mt-2" style={{ color: "var(--danger)" }}>
                {formError}
              </p>
            ) : null}
            {rateLimit && cooldownLeft > 0 ? (
              <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>
                Další pokus za {cooldownLeft}s
              </p>
            ) : null}
          </CardContainer>
        )}

        {mode === "token" && SHOW_DEV_SETTINGS ? (
          <CardContainer>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              <strong>Příklad správného přístupu:</strong>
            </p>
            <code
              className="text-xs block mt-2 p-2 rounded"
              style={{ background: "var(--surface-2)", color: "var(--fg)", textAlign: "left" }}
            >
              {`<form method="POST" action="/api/auth">`}
              <br />
              {`  <input type="hidden" name="token" value="your-token" />`}
              <br />
              {`  <button type="submit">Otevřít aplikaci</button>`}
              <br />
              {`</form>`}
              <br />
              {`nebo /api/auth?token=…`}
            </code>
            <div className="mt-4 p-3 rounded" style={{ background: "var(--surface-2)" }}>
              <Button
                onClick={() => {
                  const cookies = document.cookie;
                  console.log("All cookies:", cookies);
                  alert(`Cookies: ${cookies || "none"}`);
                }}
                style={{
                  fontSize: "0.75rem",
                  padding: "0.5rem",
                  borderRadius: "0.25rem",
                  border: "none",
                }}
              >
                Check Cookies
              </Button>
            </div>
          </CardContainer>
        ) : null}
      </div>
    </div>
  );
}
