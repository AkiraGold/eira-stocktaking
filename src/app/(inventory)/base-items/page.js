"use client";
import React, { useState, useCallback } from "react";
import Link from "next/link";
import QRScannerModal from "@/components/organisms/QRScannerModal";
import { useRouter } from "next/navigation";
import HeadingCard from "@/components/molecules/HeadingCard";
import ListSearchDock from "@/components/molecules/ListSearchDock";
import { ContextButton, ContextRow } from "@/components/molecules/ContextMenu";
import SortOptionsModal from "@/components/organisms/SortOptionsModal";
import StocktakingItemCard from "@/components/organisms/StocktakingItemCard";
import StocktakingItemCardSkeleton from "@/components/organisms/StocktakingItemCardSkeleton";
import AddToInventoryModal from "@/components/organisms/AddToInventoryModal";
import StateBadge from "@/components/atoms/StateBadge";
import { Pagination } from "@/components/molecules/Pagination";
import UserLocationPicker from "@/components/organisms/UserLocationPicker";
import { useBaseItemsInventoryLayout } from "@/contexts/BaseItemsInventoryLayoutContext";
import { useInventoryMembership } from "@/hooks/useInventoryMembership";
import {
  ASSETS_PATH,
  buildBaseItemUrl,
  buildStocktakingNewItemUrl,
  buildStocktakingItemUrl,
} from "@/utils/inventoryNavigation";
import { useSelectedInventura } from "@/hooks/useSelectedInventura";
import { isInventuraActive } from "@/utils/inventuraEventStates";
import { useSettings } from "@/hooks/useSettings";
import { useOfflineStatus } from "@/offline/useOfflineStatus";
import { INVENTORY_DISPLAY_MODE, isUncheckedState } from "@/utils/inventoryStates";

const sortOptions = [
    { label: "ID", value: "id" },
    { label: "Jméno", value: "name" },
    { label: "Popisek", value: "description" },
];

const RETURN_TO = ASSETS_PATH;

export default function BaseItemsPage() {
    const router = useRouter();
    const { selectedInventura } = useSelectedInventura();
    const inventuraId = isInventuraActive(selectedInventura) ? Number(selectedInventura.id) : null;
    const {
        pageState,
        updatePageState,
        pageSize,
        handleLocationChange,
        items,
        total,
        loading,
        error,
        goToPage1Based,
        appendNextChunk,
        highlightPage1Based,
        canAppendMore,
        persistFeedState,
        persistScrollState,
    } = useBaseItemsInventoryLayout();

    const [isOptionsModalOpen, setIsOptionsModalOpen] = useState(false);
    const [isQRModalOpen, setIsQRModalOpen] = useState(false);
    const [lastScannedQr, setLastScannedQr] = useState(null);
    const [addItem, setAddItem] = useState(null);
    const [addedName, setAddedName] = useState("");
    const [searchDockHeight, setSearchDockHeight] = useState(0);
    const handleSearchDockHeight = useCallback((h) => setSearchDockHeight(h || 0), []);

    const { inventoryDisplayMode } = useSettings();
    const { online } = useOfflineStatus();
    const workflowMode = inventoryDisplayMode === INVENTORY_DISPLAY_MODE.WORKFLOW;
    const searchTerm = String(pageState.searchTerm || "").trim();
    const membership = useInventoryMembership({ eventId: inventuraId, search: searchTerm });

    const viewModes = [
        { mode: "picture", icon: "view_agenda", title: "Obrázek vlevo" },
        { mode: "detailed", icon: "photo_size_select_actual", title: "Velký obrázek nahoře" },
    ];
    const normalizedViewMode = pageState.viewMode === "detailed" ? "detailed" : "picture";
    const currentViewIdx = Math.max(0, viewModes.findIndex((vm) => vm.mode === normalizedViewMode));
    const nextViewMode = () => {
        const newViewMode = viewModes[(currentViewIdx + 1) % viewModes.length].mode;
        updatePageState({ viewMode: newViewMode });
    };

    /** Sken QR v majetku: kód se použije jako hledaný výraz a zapamatuje se pro založení nového předmětu. */
    function handleScan(value) {
        const code = String(value ?? "").trim();
        setIsQRModalOpen(false);
        if (!code) return;
        setLastScannedQr(code);
        updatePageState({ searchTerm: code, currentPage: 0 });
    }

    const newItemUrl = inventuraId
        ? buildStocktakingNewItemUrl(inventuraId, { returnTo: RETURN_TO, qr: lastScannedQr || undefined })
        : null;

    const renderItemActions = (item) => (
        <ContextButton>
            <ContextRow
                icon="edit"
                label="Upravit"
                action={() => router.push(buildBaseItemUrl(item.id, { returnTo: RETURN_TO, edit: true }))}
            />
            <ContextRow
                icon="visibility"
                label="Zobrazit detail"
                action={() => router.push(buildBaseItemUrl(item.id, { returnTo: RETURN_TO }))}
            />
        </ContextButton>
    );

    /** Pravý sloupec: stav v inventuře, nebo pill Přidat (mockup Majetek). */
    const renderMembership = useCallback(
        (item) => {
            if (!inventuraId || !searchTerm || !membership.known) return null;
            const inInventory = membership.findInInventory(item);
            if (inInventory) {
                if (workflowMode && isUncheckedState(inInventory.state)) {
                    return (
                        <span style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", whiteSpace: "nowrap" }}>
                            V inventuře
                        </span>
                    );
                }
                return <StateBadge state={inInventory.state} />;
            }
            return (
                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setAddItem(item);
                    }}
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        minHeight: 28,
                        padding: "4px 10px",
                        borderRadius: 999,
                        border: "none",
                        background: "var(--st-new-bg)",
                        color: "var(--st-new)",
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                    }}
                >
                    <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 14 }}>
                        link
                    </span>
                    Přidat
                </button>
            );
        },
        [inventuraId, searchTerm, membership, workflowMode]
    );

    const renderCard = (item) => (
        <Link
            key={item.id}
            href={buildBaseItemUrl(item.id, { returnTo: RETURN_TO })}
            scroll={false}
            onClick={() => {
                persistFeedState();
                persistScrollState({ anchorId: item.id });
            }}
            style={{ textDecoration: "none", color: "inherit", minWidth: 0 }}
            data-feed-item-id={item.id}
        >
            <StocktakingItemCard
                item={item}
                variant={normalizedViewMode}
                renderActions={renderItemActions}
                renderQuickActions={renderMembership}
                enableLazyImageFetch={true}
                showInventoryDetails={false}
                useStateColor={false}
            />
        </Link>
    );

    const skeletons = (prefix) =>
        Array.from({ length: pageSize }, (_, index) => (
            <StocktakingItemCardSkeleton key={`${prefix}-${index}`} variant={normalizedViewMode} />
        ));

    let statusLine = "Celá evidence majetku";
    if (searchTerm) {
        statusLine = loading
            ? "Hledám v evidenci majetku…"
            : `Výsledky v evidenci majetku · ${total}`;
        if (inventuraId && membership.loading) statusLine += " · kontroluji členství v inventuře…";
        else if (!inventuraId) statusLine += " · pro přidání do inventury vyberte aktivní inventuru";
    } else {
        statusLine += " · napište název nebo číslo";
    }

    return (
        <main className="relative flex flex-col items-center" style={{ minHeight: "calc(100dvh - var(--bottom-nav-h, 0px))" }}>
            <div
                className="container"
                style={{
                    width: "100%",
                    background: "var(--bg)",
                    display: "flex",
                    padding: "1rem",
                    paddingBottom: searchDockHeight ? `${searchDockHeight}px` : "1rem",
                    flexDirection: "column",
                    gap: "1rem",
                }}
            >
                <HeadingCard
                    heading="Majetek"
                    rightActions={[
                        {
                            icon: viewModes[currentViewIdx].icon,
                            onClick: nextViewMode,
                            title: viewModes[currentViewIdx].title || "Změnit zobrazení",
                        },
                        { icon: "sort", onClick: () => setIsOptionsModalOpen(true), title: "Řazení" },
                    ]}
                />

                <UserLocationPicker label="Umístění" onChange={handleLocationChange} />

                <div style={{ fontSize: 13, color: "var(--muted)" }}>{statusLine}</div>

                {addedName ? (
                    <div role="status" style={{ borderRadius: 12, background: "var(--st-ok-bg)", color: "var(--ok)", padding: "10px 12px", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
                        <span className="material-icons-round" style={{ fontSize: 18 }}>check_circle</span>
                        <span style={{ flex: 1, minWidth: 0 }}>Přidáno do inventury: {addedName}</span>
                        <button type="button" aria-label="Zavřít" onClick={() => setAddedName("")} style={{ border: "none", background: "none", cursor: "pointer", display: "flex" }}>
                            <span className="material-icons-round" style={{ fontSize: 18, color: "var(--ok)" }}>close</span>
                        </button>
                    </div>
                ) : null}

                {!online ? (
                    <div style={{ borderRadius: 12, background: "var(--surface-2)", padding: "10px 12px", fontSize: 14, display: "flex", gap: 8, alignItems: "center" }}>
                        <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 18 }}>cloud_off</span>
                        Bez signálu nejde prohledávat evidenci majetku ani zakládat předměty.
                    </div>
                ) : error ? (
                    <div>Chyba: {error.message}</div>
                ) : null}
                <div className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:gap-3">
                    {loading && items.length === 0
                        ? skeletons("skeleton")
                        : items.map((item) => renderCard(item))}
                    {loading && items.length > 0 ? skeletons("append-skel") : null}
                </div>
                <Pagination
                    variant="feed"
                    total={total}
                    pageSize={pageSize}
                    highlightPage1Based={highlightPage1Based}
                    loading={loading}
                    onPageSelect1Based={goToPage1Based}
                    onAppendNext={appendNextChunk}
                    canAppendMore={canAppendMore}
                    appendNextLabel={`Načíst dalších ${pageSize}`}
                />

                {newItemUrl && online ? (
                    <button
                        type="button"
                        onClick={() => router.push(newItemUrl)}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 6,
                            width: "100%",
                            minHeight: 40,
                            padding: "8px 12px",
                            borderRadius: 12,
                            border: "1px dashed var(--line)",
                            background: "transparent",
                            color: "var(--muted)",
                            fontSize: 14,
                            fontWeight: 600,
                            cursor: "pointer",
                            boxSizing: "border-box",
                        }}
                    >
                        <span className="material-icons-round" aria-hidden="true" style={{ fontSize: 18 }}>
                            add
                        </span>
                        Založit nový předmět
                        {lastScannedQr ? ` · ${lastScannedQr}` : ""}
                    </button>
                ) : null}

                <SortOptionsModal
                    isOpen={isOptionsModalOpen}
                    onClose={() => setIsOptionsModalOpen(false)}
                    sortOptions={sortOptions}
                    initialSortBy={pageState.sortBy}
                    initialSortOrder={pageState.sortOrder}
                    onChange={({ sortBy: newSortBy, sortOrder: newSortOrder }) => {
                        updatePageState({ sortBy: newSortBy, sortOrder: newSortOrder, currentPage: 0 });
                    }}
                />
                <QRScannerModal isOpen={isQRModalOpen} onClose={() => setIsQRModalOpen(false)} onScan={handleScan} validate={false} />

                <AddToInventoryModal
                    baseItem={addItem}
                    eventId={inventuraId}
                    onClose={() => setAddItem(null)}
                    onAdded={(baseItem, created) => {
                        membership.markAdded(baseItem, created);
                        setAddItem(null);
                        setAddedName(baseItem?.name || "Předmět");
                    }}
                />

                <ListSearchDock
                    value={pageState.searchTerm}
                    onChange={(searchTerm) => updatePageState({ searchTerm, currentPage: 0 })}
                    onScanClick={() => setIsQRModalOpen(true)}
                    onHeightChange={handleSearchDockHeight}
                />
            </div>
        </main>
    );
}
