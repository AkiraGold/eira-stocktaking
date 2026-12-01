"use client";
import React, { useState, useEffect } from "react";
import { useStocktakingLists } from "@/hooks/useStocktakingLists";
import HeadingCard from "@/components/molecules/HeadingCard";
import SortOptionsModal from "@/components/organisms/SortOptionsModal";
import { Pagination } from "@/components/molecules/Pagination";
import { useSelectedInventura } from "@/hooks/useSelectedInventura";
import { useSettings } from "@/hooks/useSettings";
import StocktakingListCard from "@/components/organisms/StocktakingListCard";
import { headingBackAction, HOME_PATH } from "@/utils/inventoryNavigation";
import {
    CLOSED_INVENTURA_MESSAGE,
    EVENT_STATE_INITIATED,
    isInventuraClosed,
} from "@/utils/inventuraEventStates";

const sortOptions = [
    { label: 'ID', value: 'id' },
    { label: 'Datum', value: 'date' },
    { label: 'Poznámka k inventuře', value: 'note' }
];

export default function StocktakingOperationsList() {
    const { itemsPerPage } = useSettings();
    const [sortBy, setSortBy] = useState("id");
    const [sortOrder, setSortOrder] = useState('asc');
    const [page, setPage] = useState(0);
    const [isOptionsModalOpen, setIsOptionsModalOpen] = useState(false);
    const { selectedInventura, selectInventura } = useSelectedInventura();
    const closedInventuraSelected = isInventuraClosed(selectedInventura);
    const noInventuraSelected = !selectedInventura?.id;

    const [operations, total, loading, error] = useStocktakingLists({ 
        page,
        limit: itemsPerPage,
        sortBy: sortBy,
        sortOrder: sortOrder,
    });

    // Řízení režimu z EIRA (krok 5), aktivovat po úpravě v EIRA spolu s blokem v hooks/useSettings.js:
    // nastavení inventury (režim Pracovní) se může změnit, proto obnovíme uloženou kopii.
    // useEffect(() => {
    //     if (!selectedInventura?.id || !operations.length) return;
    //     const fresh = operations.find((op) => String(op.id) === String(selectedInventura.id));
    //     if (!fresh) return;
    //     const merged = { ...selectedInventura, ...fresh, state: EVENT_STATE_INITIATED, stateLabel: "Zahájený" };
    //     if (JSON.stringify(merged) !== JSON.stringify(selectedInventura)) selectInventura(merged);
    //     // eslint-disable-next-line react-hooks/exhaustive-deps
    // }, [operations]);

    const totalPages = total > 0 ? Math.ceil(total / itemsPerPage) : 1;

    const handleInventuraClick = (op) => {
        // API returns only Zahájený rows — stamp state client-side (not in DTO / SQL).
        selectInventura({
            ...op,
            state: EVENT_STATE_INITIATED,
            stateLabel: "Zahájený",
        });
    };

    return (
        <div className="relative min-h-screen flex flex-col items-center">
            <main className="container" style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", padding: "1rem", flexDirection: "column", gap: "1rem" }}>
                <HeadingCard
                    heading="Inventura"
                    leftActions={[headingBackAction(HOME_PATH)]}
                    rightActions={[
                        { icon: "sort", onClick: () => setIsOptionsModalOpen(true), title: "Řazení" },
                    ]}
                />

                {noInventuraSelected ? (
                    <div
                        style={{
                            padding: "12px 14px",
                            borderRadius: 12,
                            background: "var(--accent-soft)",
                            color: "var(--fg)",
                            fontSize: 13,
                            lineHeight: 1.45,
                        }}
                    >
                        Žádná inventura není vybraná. Vyberte zahájenou inventuru níže.
                        Majetek (záložka) funguje i bez výběru.
                    </div>
                ) : null}

                {closedInventuraSelected && (
                    <div
                        style={{
                            padding: "12px 14px",
                            borderRadius: 12,
                            background: "var(--st-no-bg)",
                            border: "1px solid var(--st-no-bg)",
                            color: "var(--danger)",
                            fontSize: 13,
                            lineHeight: 1.45,
                        }}
                    >
                        {CLOSED_INVENTURA_MESSAGE}
                    </div>
                )}

                {loading ? <div>Načítání...</div> : null}
                {error ? <div>Chyba: {error.message}</div> : null}
                {!loading && !error && operations.length === 0 ? (
                    <div style={{ color: "var(--muted)", fontSize: 14 }}>
                        Žádná inventura ve stavu Zahájený.
                    </div>
                ) : null}
                <div className="flex flex-col gap-2">
                    {operations.map(op => (
                        <StocktakingListCard
                            key={op.id}
                            operation={op}
                            href={`/`}
                            onClick={() => handleInventuraClick(op)}
                        />
                    ))}
                </div>

                <Pagination
                    variant="nav"
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={(newPage) => setPage(newPage)}
                />

                <SortOptionsModal
                    isOpen={isOptionsModalOpen}
                    onClose={() => setIsOptionsModalOpen(false)}
                    sortOptions={sortOptions}
                    initialSortBy={sortBy}
                    initialSortOrder={sortOrder}
                    onChange={({ sortBy: newSortBy, sortOrder: newSortOrder }) => {
                        setSortBy(newSortBy);
                        setSortOrder(newSortOrder);
                        setPage(0); // Reset to first page when sorting changes
                    }}
                />
            </main>
        </div>
    );
}