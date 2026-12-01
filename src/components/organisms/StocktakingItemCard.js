import React from "react";
import CardItemName from "@/components/atoms/CardItemName";
import CardItemDescription from "@/components/atoms/CardItemDescription";
import CardItemNote from "@/components/atoms/CardItemNote";
// import CardItemDate from "@/components/atoms/CardItemDate";
import StateBadge from "@/components/atoms/StateBadge";
import { useItemImage } from "@/hooks/useItemImage";

function ThumbMedia({
  itemId,
  imageSrc,
  imageError,
  imageLoaded,
  imageRef,
  showImage,
  showLoadingPlaceholder,
  showNoImagePlaceholder,
  onLoad,
  onError,
  size,
  radius = 10,
  fullWidth = false,
}) {
  return (
    <div
      style={{
        width: fullWidth ? "100%" : size,
        height: size,
        borderRadius: fullWidth ? 0 : radius,
        flex: "none",
        overflow: "hidden",
        background: "var(--surface-2)",
        color: "var(--muted)",
        display: "grid",
        placeItems: "center",
        position: "relative",
      }}
    >
      {imageSrc && !imageError ? (
        <img
          key={`${itemId}-${imageSrc}`}
          ref={imageRef}
          src={imageSrc}
          alt=""
          loading="lazy"
          onLoad={onLoad}
          onError={onError}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: showImage ? "block" : "none",
          }}
        />
      ) : null}
      {showLoadingPlaceholder ? (
        <div
          className="image-placeholder-pulse"
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, var(--skeleton) 25%, var(--skeleton-hi) 50%, var(--skeleton) 75%)",
            backgroundSize: "200% 100%",
          }}
        />
      ) : null}
      {showNoImagePlaceholder ? (
        <span className="material-icons-round" style={{ fontSize: fullWidth ? 28 : 20 }} aria-hidden="true">
          image_not_supported
        </span>
      ) : null}
    </div>
  );
}

/**
 * Inventura list card.
 * - picture: thumb left (mockup row)
 * - detailed: big photo above text
 * Neutral surface; badges carry state. Inv. numbers omitted. Last check commented out.
 */
export default function StocktakingItemCard({
  item,
  renderActions,
  renderQuickActions,
  /** @deprecated use variant */
  compact = false,
  variant = null,
  enableLazyImageFetch = false,
  showInventoryDetails = true,
  useStateColor = true,
}) {
  const resolvedVariant = variant || (compact ? "picture" : "detailed");
  const isPicture = resolvedVariant === "picture";

  const [imageLoaded, setImageLoaded] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);
  const imageRef = React.useRef(null);
  const knownHasImage = item?.hasImage === true;
  const { containerRef, imageSrc, isWaitingForLazyImage } = useItemImage({
    itemId: item?.id,
    itemImage: item?.image,
    enableLazyImageFetch: enableLazyImageFetch && knownHasImage,
    fetchByIdWhenMissing: knownHasImage,
  });

  const imageResetKey = `${imageSrc ?? ""}::${item.id}::${item?.hasImage}`;
  const [prevImageResetKey, setPrevImageResetKey] = React.useState(imageResetKey);
  if (imageResetKey !== prevImageResetKey) {
    setPrevImageResetKey(imageResetKey);
    setImageLoaded(false);
    setImageError(false);
  }

  const showImage = Boolean(imageSrc) && !imageError && imageLoaded;
  const showLoadingPlaceholder =
    knownHasImage && !imageError && !imageLoaded && (isWaitingForLazyImage || Boolean(imageSrc));
  const showNoImagePlaceholder = !showImage && !showLoadingPlaceholder;

  React.useEffect(() => {
    if (!imageSrc || imageError) return;
    const img = imageRef.current;
    if (!img) return;
    if (img.complete) {
      if (img.naturalWidth > 0) setImageLoaded(true);
      else setImageError(true);
    }
  }, [imageSrc, imageError]);

  const quick = renderQuickActions ? renderQuickActions(item) : null;
  const mediaProps = {
    itemId: item.id,
    imageSrc,
    imageError,
    imageLoaded,
    imageRef,
    showImage,
    showLoadingPlaceholder,
    showNoImagePlaceholder,
    onLoad: () => setImageLoaded(true),
    onError: () => setImageError(true),
  };

  const textBlock = (
    <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
      <CardItemName>{item.name}</CardItemName>
      {item.description ? <CardItemDescription>{item.description}</CardItemDescription> : null}
      {showInventoryDetails && item.note ? <CardItemNote showLabel={false}>{item.note}</CardItemNote> : null}
      {/* Last check — restore if needed:
      {showInventoryDetails ? (
        <CardItemDate>
          Poslední kontrola {item.lastCheck ? new Date(item.lastCheck).toLocaleString() : ""}
        </CardItemDate>
      ) : null}
      */}
    </div>
  );

  const trailing = (
    <>
      {quick ? <div style={{ flex: "none" }}>{quick}</div> : null}
      {useStateColor && item.state && !quick ? (
        <div style={{ flex: "none" }}>
          <StateBadge state={item.state} />
        </div>
      ) : null}
      {renderActions ? <div style={{ flex: "none" }}>{renderActions(item)}</div> : null}
    </>
  );

  return (
    <div
      ref={containerRef}
      style={{
        display: "flex",
        flexDirection: isPicture ? "row" : "column",
        alignItems: isPicture ? "center" : "stretch",
        gap: isPicture ? 10 : 0,
        padding: isPicture ? "10px 12px" : 0,
        borderRadius: 14,
        background: "var(--surface)",
        border: "1px solid var(--line)",
        minWidth: 0,
        height: "100%",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <style jsx>{`
        .image-placeholder-pulse {
          animation: imagePlaceholderPulse 1.2s linear infinite;
        }
        @keyframes imagePlaceholderPulse {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }
      `}</style>

      {isPicture ? (
        <>
          <ThumbMedia {...mediaProps} size={44} />
          {textBlock}
          {trailing}
        </>
      ) : (
        <>
          <ThumbMedia {...mediaProps} size={120} fullWidth />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "12px 14px",
              minWidth: 0,
            }}
          >
            {textBlock}
            {trailing}
          </div>
        </>
      )}
    </div>
  );
}
