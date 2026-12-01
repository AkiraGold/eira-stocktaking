"use client";

import { useEffect, useRef, useState } from "react";
import QrScanner from "react-qr-barcode-scanner";

const accentCorner = (pos) => {
  const base = {
    position: "absolute",
    width: 28,
    height: 28,
    borderColor: "var(--accent)",
    borderStyle: "solid",
    pointerEvents: "none",
  };
  if (pos === "tl") return { ...base, top: 0, left: 0, borderWidth: "3px 0 0 3px", borderRadius: "10px 0 0 0" };
  if (pos === "tr") return { ...base, top: 0, right: 0, borderWidth: "3px 3px 0 0", borderRadius: "0 10px 0 0" };
  if (pos === "bl") return { ...base, bottom: 0, left: 0, borderWidth: "0 0 3px 3px", borderRadius: "0 0 0 10px" };
  return { ...base, bottom: 0, right: 0, borderWidth: "0 3px 3px 0", borderRadius: "0 0 10px 0" };
};

/**
 * Inline QR scanner matching inventura surface chrome (card + accent corners).
 * When `active` is false, the camera is not mounted.
 */
export default function InlineQrScanner({ active, onScan, validate, wrapperStyle }) {
  const [scannedDataString, setScannedDataString] = useState(null);
  const [displayMessage, setDisplayMessage] = useState("Skenujte QR kód…");
  const [scannerError, setScannerError] = useState(false);
  const [scannerSession, setScannerSession] = useState(0);
  const lastSubmittedRef = useRef(null);
  const openedAtRef = useRef(0);

  const [prevActive, setPrevActive] = useState(active);
  if (active !== prevActive) {
    setPrevActive(active);
    setScannedDataString(null);
    setScannerError(false);
    setDisplayMessage("Skenujte QR kód…");
    if (active) {
      setScannerSession((prev) => prev + 1);
    }
  }

  useEffect(() => {
    if (active) {
      openedAtRef.current = Date.now();
    }
  }, [active]);

  const [prevScanned, setPrevScanned] = useState(scannedDataString);
  if (scannedDataString !== prevScanned) {
    setPrevScanned(scannedDataString);
    if (!scannedDataString) {
      if (!scannerError) setDisplayMessage("Skenujte QR kód…");
    } else {
      setScannerError(false);
    }
  }

  useEffect(() => {
    if (!scannedDataString) return;
    let cancelled = false;
    (async () => {
      await Promise.resolve();
      if (cancelled) return;
      if (validate) {
        let result = { valid: false, message: "QR není ve správném formátu JSON." };
        try {
          const parsed = JSON.parse(scannedDataString);
          result = validate(parsed);
        } catch (_e) {
          /* ignore */
        }
        if (result.valid) {
          setDisplayMessage(result.message || "Naskenováno!");
          lastSubmittedRef.current = scannedDataString;
          onScan(scannedDataString, result.data);
        } else {
          setDisplayMessage(result.message || "QR není platný.");
        }
      } else {
        lastSubmittedRef.current = scannedDataString;
        onScan(scannedDataString);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scannedDataString]);

  const handleScan = (err, result) => {
    if (result && result.text) {
      const candidate = String(result.text).trim();
      if (!candidate) {
        return;
      }
      const warmupMs = Date.now() - openedAtRef.current;
      if (candidate === lastSubmittedRef.current && warmupMs < 1200) {
        return;
      }
      setScannedDataString(candidate);
      setScannerError(false);
    } else if (err) {
      setScannerError(true);
      setScannedDataString(null);
    }
  };

  if (!active) {
    return null;
  }

  return (
    <div
      style={{
        background: "var(--surface)",
        textAlign: "center",
        position: "relative",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 16,
        overflow: "hidden",
        border: "1px solid var(--line)",
        flex: 1,
        minHeight: 0,
        ...(wrapperStyle || {}),
      }}
    >
      <div style={{ flexGrow: 1, position: "relative", width: "100%", overflow: "hidden", minHeight: 0, background: "var(--surface-2)" }}>
        <QrScanner
          key={scannerSession}
          onUpdate={handleScan}
          onError={(error) => handleScan(error, null)}
          constraints={{ facingMode: "environment" }}
          style={{ width: "100%", height: "100%", minHeight: "220px" }}
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: "min(60vw, 200px)",
            height: "min(60vw, 200px)",
            pointerEvents: "none",
            boxShadow: "0 0 0 9999px rgba(0,0,0,0.28)",
          }}
        >
          <i style={accentCorner("tl")} />
          <i style={accentCorner("tr")} />
          <i style={accentCorner("bl")} />
          <i style={accentCorner("br")} />
        </div>
      </div>
      <div
        style={{
          color: "var(--fg)",
          whiteSpace: "pre-line",
          fontSize: "0.875rem",
          padding: "0.75rem",
          minHeight: "40px",
          flexShrink: 0,
          fontWeight: 600,
          background: "var(--surface-2)",
        }}
      >
        {displayMessage}
      </div>
    </div>
  );
}
