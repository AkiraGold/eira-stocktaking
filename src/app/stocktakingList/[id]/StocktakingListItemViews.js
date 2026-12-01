"use client";

import React, { memo } from "react";
import Link from "next/link";
import { buildStocktakingItemUrl } from "@/utils/inventoryNavigation";
import StocktakingItemCard from "@/components/organisms/StocktakingItemCard";
import StocktakingItemCardSkeleton from "@/components/organisms/StocktakingItemCardSkeleton";

/** Map legacy stored view modes onto picture / detailed. */
export function normalizeListViewMode(viewMode) {
    if (viewMode === "detailed") return "detailed";
    // grid + compact + picture → picture-left row (wide screens auto-grid via CSS)
    return "picture";
}

const MemoStocktakingItemCard = memo(StocktakingItemCard, (prev, next) => {
    if (prev.variant !== next.variant) return false;
    if (prev.compact !== next.compact) return false;
    if (prev.renderActions !== next.renderActions) return false;
    if (prev.renderQuickActions !== next.renderQuickActions) return false;
    const a = prev.item;
    const b = next.item;
    if (a === b) return true;
    if (!a || !b) return false;
    return (
        a.id === b.id &&
        a.name === b.name &&
        a.description === b.description &&
        a.note === b.note &&
        a.state === b.state &&
        a.lastCheck === b.lastCheck &&
        a.image === b.image &&
        a.hasImage === b.hasImage
    );
});
MemoStocktakingItemCard.displayName = "MemoStocktakingItemCard";

function ItemLink({ stocktakingId, itemId, children, onNavigate, itemDetailReturnTo }) {
    return (
        <Link
            href={buildStocktakingItemUrl(stocktakingId, itemId, {
                returnTo: itemDetailReturnTo,
            })}
            scroll={false}
            onClick={() => onNavigate?.(itemId)}
            style={{ textDecoration: "none", color: "inherit", minWidth: 0 }}
            data-feed-item-id={itemId}
        >
            {children}
        </Link>
    );
}

/** One list that stacks on phone and becomes a CSS grid on wide screens. */
function ListShell({ children }) {
    return (
        <div
            className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:gap-3"
            style={{ width: "100%" }}
        >
            {children}
        </div>
    );
}

function SkeletonBatch({ variant, pageSize, prefix }) {
    return (
        <ListShell>
            {Array.from({ length: pageSize }, (_, index) => (
                <StocktakingItemCardSkeleton key={`${prefix}-${index}`} variant={variant} />
            ))}
        </ListShell>
    );
}

/**
 * Inventura list: picture-left rows (mockup 3/7). Wide screens auto-grid via CSS.
 */
export default function StocktakingListItemViews({
    viewMode,
    loading,
    appendLoading = false,
    items,
    stocktakingId,
    pageSize,
    renderItemActions,
    renderItemQuickActions,
    onItemNavigate,
    itemDetailReturnTo,
}) {
    const variant = normalizeListViewMode(viewMode);

    if (loading) {
        return <SkeletonBatch variant={variant} pageSize={pageSize} prefix="skeleton" />;
    }

    return (
        <>
            <ListShell>
                {items.map((item) => (
                    <ItemLink
                        key={item.id}
                        stocktakingId={stocktakingId}
                        itemId={item.id}
                        onNavigate={onItemNavigate}
                        itemDetailReturnTo={itemDetailReturnTo}
                    >
                        <MemoStocktakingItemCard
                            item={item}
                            variant={variant}
                            renderActions={renderItemActions}
                            renderQuickActions={renderItemQuickActions}
                            enableLazyImageFetch={true}
                        />
                    </ItemLink>
                ))}
            </ListShell>
            {appendLoading ? (
                <div style={{ marginTop: 8 }}>
                    <SkeletonBatch variant={variant} pageSize={pageSize} prefix="append-skel" />
                </div>
            ) : null}
        </>
    );
}
