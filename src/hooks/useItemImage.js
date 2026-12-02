import React from "react";
import { SHOW_DEV_SETTINGS } from "@/utils/devFlags";
import { useOfflineStatus } from "@/offline/useOfflineStatus";

const getImageDebugDelayMs = () => {
  if (typeof window === "undefined") return 0;
  if (!SHOW_DEV_SETTINGS) return 0;
  const enabledRaw = localStorage.getItem("settings_imageDebugDelayEnabled");
  const enabled = enabledRaw ? JSON.parse(enabledRaw) : false;
  if (!enabled) return 0;
  const raw = Number(localStorage.getItem("settings_imageDebugDelayMs") ?? 700);
  if (!Number.isFinite(raw)) return 700;
  return Math.max(0, Math.min(raw, 5000));
};

function detectImageMimeFromBase64(base64) {
  if (!base64 || typeof base64 !== "string") return "image/jpeg";
  if (base64.startsWith("/9j/")) return "image/jpeg";
  if (base64.startsWith("iVBORw0KGgo")) return "image/png";
  if (base64.startsWith("R0lGOD")) return "image/gif";
  if (base64.startsWith("UklGR")) return "image/webp";
  return "image/jpeg";
}

function normalizeInlineImage(imageValue) {
  if (!imageValue || typeof imageValue !== "string") return null;
  if (/^data:image\//.test(imageValue)) return imageValue;
  if (/^[A-Za-z0-9+/=]+$/.test(imageValue) && imageValue.length > 100) {
    return `data:${detectImageMimeFromBase64(imageValue)};base64,${imageValue}`;
  }
  return imageValue;
}

function delayReadyFor(itemImage, debugDelayMs) {
  const inline = normalizeInlineImage(itemImage);
  if (inline) return true;
  return debugDelayMs <= 0;
}

export function useItemImage({
  itemId,
  itemImage,
  /** @deprecated ignored — row/picture cards also lazy-load thumbs */
  compact = false,
  enableLazyImageFetch = false,
  fetchByIdWhenMissing = true,
  lazyUrlBuilder = (id) => `/api/objects/${id}/thumbnail`,
  observerRootMargin = "200px 0px",
}) {
  const { online } = useOfflineStatus();
  const containerRef = React.useRef(null);
  const [isVisible, setIsVisible] = React.useState(false);
  const [debugDelayMs, setDebugDelayMs] = React.useState(() => getImageDebugDelayMs());
  const [delayReady, setDelayReady] = React.useState(() =>
    delayReadyFor(itemImage, getImageDebugDelayMs())
  );

  const resetKey = `${itemId}|${itemImage}|${enableLazyImageFetch}|${fetchByIdWhenMissing}|${debugDelayMs}`;
  const [prevResetKey, setPrevResetKey] = React.useState(resetKey);
  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    setIsVisible(false);
    setDelayReady(delayReadyFor(itemImage, debugDelayMs));
  }

  React.useEffect(() => {
    const sync = () => setDebugDelayMs(getImageDebugDelayMs());
    if (typeof window === "undefined") return;
    window.addEventListener("settings-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("settings-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  React.useEffect(() => {
    if (debugDelayMs <= 0) return;
    if (normalizeInlineImage(itemImage)) return;
    const timer = setTimeout(() => setDelayReady(true), debugDelayMs);
    return () => clearTimeout(timer);
  }, [itemId, itemImage, enableLazyImageFetch, debugDelayMs]);

  React.useEffect(() => {
    if (!enableLazyImageFetch || itemImage) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const rect = node.getBoundingClientRect();
    const vh = typeof window !== "undefined" ? window.innerHeight : 0;
    if (rect.bottom > -200 && rect.top < vh + 200) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: observerRootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [enableLazyImageFetch, itemImage, itemId, observerRootMargin]);

  const inlineImageSrc = normalizeInlineImage(itemImage);
  const shouldAttemptIdFallback = online && !inlineImageSrc && !!itemId && fetchByIdWhenMissing;

  const shouldUseIdFallback =
    shouldAttemptIdFallback && delayReady && (enableLazyImageFetch ? isVisible : true);

  const lazyImageSrc =
    shouldUseIdFallback
      ? lazyUrlBuilder(itemId)
      : null;

  const imageSrc = inlineImageSrc || lazyImageSrc;
  const isWaitingForIdImage =
    shouldAttemptIdFallback && (enableLazyImageFetch ? (!isVisible || !delayReady) : !delayReady);
  const isWaitingForLazyImage = isWaitingForIdImage;
  const imageUnavailableOffline = !online && !inlineImageSrc && !!itemId && fetchByIdWhenMissing;

  return {
    containerRef,
    imageSrc,
    isWaitingForLazyImage,
    imageUnavailableOffline,
  };
}
