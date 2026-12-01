"use client";
import { useEffect, useState } from "react";
import { isAuthenticated, setAuthToken } from "@/utils/token";
import { useRouter } from "next/navigation";
import Button from "@/components/atoms/Button";
import TextInput from "@/components/atoms/TextInput";
import CardContainer from "@/components/atoms/CardContainer";
import { SHOW_DEV_SETTINGS } from "@/utils/devFlags";

const BASE_COOLDOWN_MS = 10_000;
const ATTEMPTS_KEY = "error_token_attempts";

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

export default function ErrorPage() {
  const [showError] = useState(() => !isAuthenticated());
  const [token, setToken] = useState("");
  const [isSettingToken, setIsSettingToken] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const router = useRouter();
  const rateLimit = !SHOW_DEV_SETTINGS;

  useEffect(() => {
    if (isAuthenticated()) {
      router.push("/");
    }
  }, [router]);

  useEffect(() => {
    if (!rateLimit || cooldownUntil <= Date.now()) return undefined;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [cooldownUntil, rateLimit]);

  const cooldownLeft = rateLimit ? Math.max(0, Math.ceil((cooldownUntil - now) / 1000)) : 0;
  const blocked = isSettingToken || !token.trim() || cooldownLeft > 0;

  const handleSetToken = async () => {
    if (!token.trim() || cooldownLeft > 0) return;

    if (rateLimit) {
      const attempt = bumpAttemptCount();
      setCooldownUntil(Date.now() + cooldownMsForAttempt(attempt));
      setNow(Date.now());
    }

    setIsSettingToken(true);
    try {
      await setAuthToken(token.trim());
      window.location.assign("/");
    } catch (error) {
      console.error("Error setting token:", error);
      alert("Chyba při nastavování tokenu: " + error.message);
      setIsSettingToken(false);
    }
  };

  if (!showError) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--surface-2)" }}>
        <div style={{ fontSize: "1rem", color: "var(--muted)" }}>Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-4">🔒</div>
        <h1 className="text-2xl font-bold mb-4" style={{ color: "var(--fg)" }}>
          Přístup zamítnut
        </h1>
        <p className="mb-6" style={{ color: "var(--muted)" }}>
          Pro přístup k aplikaci je vyžadován platný token. Prosím, použijte správný odkaz s tokenem.
        </p>

        <CardContainer className="mb-4">
          <p className="text-sm mb-3" style={{ color: "var(--muted)" }}>
            Zadejte token pro přístup
          </p>
          <div className="flex gap-2">
            <TextInput
              label="Token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Zadejte token..."
            />
            <Button
              onClick={handleSetToken}
              disabled={blocked}
              style={{
                flex: "none",
                padding: "0.75rem",
                borderRadius: "0.5rem",
                alignSelf: "flex-end",
                border: "none",
              }}
            >
              {isSettingToken ? "Nastavuji..." : cooldownLeft > 0 ? `${cooldownLeft}s` : "Nastavit"}
            </Button>
          </div>
          {rateLimit && cooldownLeft > 0 ? (
            <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>
              Další pokus za {cooldownLeft}s
            </p>
          ) : null}
        </CardContainer>

        {SHOW_DEV_SETTINGS ? (
          <CardContainer>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              <strong>Příklad správného přístupu:</strong>
            </p>
            <code
              className="text-xs block mt-2 p-2 rounded"
              style={{ background: "var(--surface-2)", color: "var(--fg)" }}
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
              <p className="text-xs mb-2" style={{ color: "var(--muted)" }}>
                <strong>Debug Info:</strong>
              </p>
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
