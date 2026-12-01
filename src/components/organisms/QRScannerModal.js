import { useState, useEffect, useRef } from "react";
import QrScanner from "react-qr-barcode-scanner";
import CenteredModal from "@/components/molecules/CenteredModal";
import { modalHintStyle, modalStack } from "@/utils/modalChrome";

export default function QRScannerModal({ isOpen, onClose, onScan, validate }) {
    const [scannedDataString, setScannedDataString] = useState(null);
    const [displayMessage, setDisplayMessage] = useState("Skenujte QR kód...");
    const [showModal, setShowModal] = useState(false);
    const [scannerError, setScannerError] = useState(false);
    const [scannerSession, setScannerSession] = useState(0);
    const lastSubmittedRef = useRef(null);
    const openedAtRef = useRef(0);

    const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
    if (isOpen !== prevIsOpen) {
        setPrevIsOpen(isOpen);
        if (!isOpen) {
            setShowModal(false);
            setScannedDataString(null);
            setScannerError(false);
            setDisplayMessage("Skenujte QR kód...");
        } else {
            setShowModal(true);
            setScannerSession((prev) => prev + 1);
            setDisplayMessage("Skenujte QR kód...");
            setScannedDataString(null);
            setScannerError(false);
        }
    }

    useEffect(() => {
        if (isOpen) {
            openedAtRef.current = Date.now();
        }
    }, [isOpen]);

    const [prevScanned, setPrevScanned] = useState(scannedDataString);
    if (scannedDataString !== prevScanned) {
        setPrevScanned(scannedDataString);
        if (!scannedDataString) {
            if (!scannerError) setDisplayMessage("Skenujte QR kód...");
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
                } catch (e) { }
                if (result.valid) {
                    setDisplayMessage(result.message || "Naskenováno!");
                    lastSubmittedRef.current = scannedDataString;
                    onScan(scannedDataString, result.data);
                    onClose();
                } else {
                    setDisplayMessage(result.message || "QR není platný.");
                }
            } else {
                lastSubmittedRef.current = scannedDataString;
                onScan(scannedDataString);
                onClose();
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
            // Some camera stacks can emit the previous frame/code immediately after reopening.
            // Ignore same-as-last value only during short warmup window.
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

    if (!isOpen && !showModal) return null;

    return (
        <CenteredModal
            isOpen={showModal}
            onClose={onClose}
            title="QR Sken"
            width="90vw"
        >
            <div
                style={{
                    ...modalStack,
                    textAlign: "center",
                    position: "relative",
                    height: "60vh",
                    maxHeight: 500,
                }}
            >
                <div
                    style={{
                        flexGrow: 1,
                        position: "relative",
                        width: "100%",
                        overflow: "hidden",
                        borderRadius: 14,
                        border: "1px solid var(--line)",
                        background: "var(--surface-2)",
                    }}
                >
                    {isOpen && (
                        <QrScanner
                            key={scannerSession}
                            onUpdate={handleScan}
                            onError={(error) => handleScan(error, null)}
                            constraints={{ facingMode: "environment" }}
                            style={{ width: "100%", height: "100%" }}
                        />
                    )}
                    <div
                        style={{
                            position: "absolute",
                            top: "50%",
                            left: "50%",
                            width: "min(60vw, 200px)",
                            height: "min(60vw, 200px)",
                            transform: "translate(-50%, -50%)",
                            border: "2px solid var(--accent)",
                            borderRadius: 12,
                            boxSizing: "border-box",
                            pointerEvents: "none",
                            boxShadow: "0 0 0 9999px rgba(0,0,0,0.28)",
                        }}
                    />
                </div>

                <div
                    style={{
                        ...modalHintStyle,
                        fontStyle: "normal",
                        fontWeight: 600,
                        whiteSpace: "pre-line",
                        minHeight: 40,
                        flexShrink: 0,
                    }}
                >
                    {displayMessage}
                </div>
            </div>
        </CenteredModal>
    );
}
