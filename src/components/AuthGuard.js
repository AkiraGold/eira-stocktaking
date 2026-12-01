"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import "@/offline/OfflineBoot";
import { isAuthenticated } from "@/utils/token";
import { loadCurrentUser } from "@/hooks/useCurrentUser";

function LoadingScreen() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--surface-2)",
      }}
    >
      <div style={{ fontSize: "1rem", color: "var(--muted)" }}>Loading...</div>
    </div>
  );
}

export default function AuthGuard({ children }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkAuthAndBackend = async () => {
      setIsLoading(true);

      const authenticated = isAuthenticated();
      setIsAuth(authenticated);

      if (!authenticated) {
        if (pathname !== "/error" && pathname !== "/offline") {
          router.push("/error");
        }
        setIsLoading(false);
        return;
      }

      try {
        // Prefer cache on tab switches; force only when we have no user yet.
        await loadCurrentUser({ force: false });
        if (pathname === "/unavailable") {
          router.push("/");
        }
      } catch (err) {
        if (err?.status === 401) {
          setIsAuth(false);
          if (pathname !== "/error") {
            router.push("/error");
          }
        } else if (pathname !== "/unavailable") {
          router.push("/unavailable");
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthAndBackend();
  }, [pathname, router]);

  if (pathname === "/error" || pathname === "/offline" || pathname === "/unavailable") {
    return children;
  }

  if (isLoading || !isAuth) {
    return <LoadingScreen />;
  }

  return children;
}
