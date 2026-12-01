import React, { useRef, useState, useEffect, useCallback } from "react";
import { useItemImage } from "@/hooks/useItemImage";
import { processImageForEira } from "@/utils/processImageForEira";
import CenteredModal from "@/components/molecules/CenteredModal";
import { modalStack } from "@/utils/modalChrome";

const iconBtnStyle = {
    width: 36,
    height: 36,
    borderRadius: 10,
    padding: 0,
    background: "var(--surface)",
    border: "1px solid var(--line)",
    color: "var(--fg)",
    display: "grid",
    placeItems: "center",
    cursor: "pointer",
    boxSizing: "border-box",
    flex: "none",
    boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
};

function PictureInputButton({ onClick, title, children, style = {}, disabled = false, ...rest }) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            style={{ ...iconBtnStyle, opacity: disabled ? 0.55 : 1, ...style }}
            title={title}
            aria-label={title}
            {...rest}
        >
            {children}
        </button>
    );
}

export default function PictureInput({ label, onChange, value, editMode = false, itemId = null }) {
    const [preview, setPreview] = useState(null);
    const [objectFit, setObjectFit] = useState("cover");
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [messageModal, setMessageModal] = useState({ open: false, title: "", message: "" });
    const fileInputRef = useRef();
    const imageRef = useRef();

    const closeMessageModal = useCallback(() => {
        setMessageModal((m) => ({ ...m, open: false }));
    }, []);

    const openMessageModal = useCallback((title, message) => {
        setMessageModal({ open: true, title, message });
    }, []);

    const clearFileInput = () => {
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const [prevValue, setPrevValue] = useState(value);
    if (value !== prevValue) {
        setPrevValue(value);
        if (!value) {
            setPreview(null);
        } else if (typeof value === "string") {
            if (/^data:image\//.test(value)) {
                setPreview(value);
            } else if (/^[A-Za-z0-9+/=]+$/.test(value) && value.length > 100) {
                setPreview(`data:image/*;base64,${value}`);
            } else {
                setPreview(value);
            }
        } else if (value instanceof File) {
            setPreview(URL.createObjectURL(value));
        }
    }

    useEffect(() => {
        if (!(value instanceof File) || !preview || !String(preview).startsWith("blob:")) return undefined;
        return () => URL.revokeObjectURL(preview);
    }, [value, preview]);

    const { containerRef, imageSrc, isWaitingForLazyImage, imageUnavailableOffline } = useItemImage({
        itemId,
        itemImage: preview,
        compact: false,
        enableLazyImageFetch: false,
        fetchByIdWhenMissing: true,
    });
    const showLoadingPlaceholder = isWaitingForLazyImage || (!!imageSrc && !imageLoaded && !imageError);

    const imageResetKey = `${imageSrc ?? ""}::${itemId ?? ""}`;
    const [prevImageResetKey, setPrevImageResetKey] = useState(imageResetKey);
    if (imageResetKey !== prevImageResetKey) {
        setPrevImageResetKey(imageResetKey);
        setImageLoaded(false);
        setImageError(false);
    }

    useEffect(() => {
        if (!imageSrc) return;
        const img = imageRef.current;
        if (!img) return;
        if (img.complete) {
            if (img.naturalWidth > 0) setImageLoaded(true);
            else setImageError(true);
        }
    }, [imageSrc]);

    const handleFile = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;

        const name = (file.name || "").toLowerCase();
        const looksImage =
            (file.type && file.type.startsWith("image/")) ||
            /\.(jpe?g|png|gif|webp|bmp|heic|heif|tif{1,2})$/i.test(name);

        if (!looksImage) {
            openMessageModal(
                "Vyberte obrázek",
                "Vyberte prosím obrázek.\n\n" +
                    "Formáty, které se ukládají přímo: JPEG, PNG, GIF, WebP.\n\n" +
                    "Z jiných formátů (např. HEIC nebo HEIF z iPhonu, BMP, TIFF) se fotka před nahráním " +
                    "automaticky převede na JPEG a upraví se velikost."
            );
            clearFileInput();
            return;
        }

        setProcessing(true);
        try {
            const dataUrl = await processImageForEira(file);
            onChange && onChange(dataUrl);
        } catch (err) {
            openMessageModal("Chyba", err instanceof Error ? err.message : String(err));
        } finally {
            setProcessing(false);
            clearFileInput();
        }
    };
    const handleDelete = () => {
        setPreview(null);
        clearFileInput();
        onChange && onChange(null);
    };
    const toggleObjectFit = () => {
        setObjectFit(fit => fit === "cover" ? "contain" : "cover");
    };
    return (
        <div style={{ position: "relative", width: "100%" }}>
            {label && <label style={{ display: "block", fontWeight: 600, marginBottom: "1rem" }}>{label}</label>}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.heic,.heif"
                style={{ display: "none" }}
                onChange={handleFile}
                disabled={processing}
            />
            <picture style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                height: 280,
                position: "relative",
                overflow: "hidden"
            }}
            ref={containerRef}
            >
                {processing ? (
                    <div
                        style={{
                            position: "absolute",
                            inset: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            background: "rgba(255,255,255,0.85)",
                            borderRadius: 12,
                            fontSize: 14,
                            fontWeight: 600,
                            color: "var(--fg)",
                            zIndex: 3
                        }}
                    >
                        Zpracovávám fotku…
                    </div>
                ) : null}
                {imageSrc && !imageError ? (
                    <>
                        {showLoadingPlaceholder && (
                            <div
                                className="image-placeholder-pulse"
                                style={{
                                    position: "absolute",
                                    inset: 0,
                                    background: "linear-gradient(90deg, var(--skeleton) 25%, var(--skeleton-hi) 50%, var(--skeleton) 75%)",
                                    backgroundSize: "200% 100%",
                                    borderRadius: 12
                                }}
                            />
                        )}
                        <img
                            ref={imageRef}
                            src={imageSrc}
                            alt="preview"
                            loading="eager"
                            onLoad={() => setImageLoaded(true)}
                            onError={() => setImageError(true)}
                            style={{
                                width: "100%",
                                height: "100%",
                                objectFit,
                                borderRadius: 12,
                                visibility: imageLoaded ? "visible" : "hidden"
                            }}
                        />
                    </>
                ) : (
                    isWaitingForLazyImage ? (
                        <div
                            className="image-placeholder-pulse"
                            style={{
                                position: "absolute",
                                inset: 0,
                                background: "linear-gradient(90deg, var(--skeleton) 25%, var(--skeleton-hi) 50%, var(--skeleton) 75%)",
                                backgroundSize: "200% 100%",
                                borderRadius: 12
                            }}
                        />
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: 12 }}>
                            <span
                                style={{ color: "var(--fg)", opacity: "50%", fontSize: 32 }}
                                className="material-icons-round"
                                aria-hidden="true"
                            >
                                {imageUnavailableOffline ? "cloud_off" : "image_not_supported"}
                            </span>
                            {imageUnavailableOffline ? (
                                <span style={{ fontSize: 12, color: "var(--muted)", textAlign: "center" }}>
                                    Foto jen online
                                </span>
                            ) : null}
                        </div>
                    )
                )}
                <div
                    style={{
                        position: "absolute",
                        top: 10,
                        right: 10,
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                        zIndex: 2,
                    }}
                >
                    <PictureInputButton
                        onClick={toggleObjectFit}
                        title={objectFit === "cover" ? "Přepnout na obsah (contain)" : "Přepnout na oříznutí (cover)"}
                    >
                        <span className="material-icons-round" style={{ fontSize: 18, color: "inherit", lineHeight: 1 }}>
                            {objectFit === "cover" ? "fit_screen" : "crop"}
                        </span>
                    </PictureInputButton>
                    {editMode && (
                        <>
                            <PictureInputButton
                                onClick={() => !processing && fileInputRef.current?.click()}
                                disabled={processing}
                                title="Vybrat fotku (galerie nebo fotoaparát)"
                            >
                                <span className="material-icons-round" style={{ fontSize: 18, color: "inherit", lineHeight: 1 }}>
                                    photo_library
                                </span>
                            </PictureInputButton>
                            <PictureInputButton
                                onClick={handleDelete}
                                title="Smazat fotku"
                                style={{ color: "var(--danger)" }}
                            >
                                <span className="material-icons-round" style={{ fontSize: 18, color: "inherit", lineHeight: 1 }}>
                                    delete
                                </span>
                            </PictureInputButton>
                        </>
                    )}
                </div>
            </picture>
            <style jsx>{`
                .image-placeholder-pulse {
                    animation: imagePlaceholderPulse 1.2s linear infinite;
                }
                @keyframes imagePlaceholderPulse {
                    0% { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                }
            `}</style>
            <CenteredModal isOpen={messageModal.open} onClose={closeMessageModal} title={messageModal.title}>
                <div style={modalStack}>
                    <div
                        style={{
                            fontSize: 15,
                            lineHeight: 1.45,
                            color: "var(--fg)",
                            whiteSpace: "pre-line",
                        }}
                    >
                        {messageModal.message}
                    </div>
                </div>
            </CenteredModal>
        </div>
    );
}