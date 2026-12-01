"use client";
import React, { useState } from "react";
import { useBuildings, useStoreys, useRooms } from "../../hooks/useBuildings";
import Button from "@/components/atoms/Button";
import QRScannerModal from "@/components/organisms/QRScannerModal";
import DropdownCard from "@/components/molecules/DropdownCard";
import CenteredModal from "@/components/molecules/CenteredModal";
import { modalActions, modalStack } from "@/utils/modalChrome";

export default function LocationPickerModal({ isOpen, onClose, onSave, initialLocation }) {
    const { buildings } = useBuildings();
    const [selectedBuilding, setSelectedBuilding] = useState(null);
    const [selectedStorey, setSelectedStorey] = useState(null);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

    const { storeys } = useStoreys(selectedBuilding);
    const { rooms } = useRooms(selectedBuilding, selectedStorey);

    if (isOpen !== prevIsOpen) {
        setPrevIsOpen(isOpen);
        if (isOpen) {
            if (initialLocation) {
                const { building, storey, room } = initialLocation;
                setSelectedBuilding(building ?? null);
                setSelectedStorey(storey ?? null);
                setSelectedRoom(room ? { id: room } : null);
            } else {
                setSelectedBuilding(null);
                setSelectedStorey(null);
                setSelectedRoom(null);
            }
        }
    }

    const handleQRScan = (scannedValue) => {
        if (scannedValue) {
            try {
                let parsedScanData;
                if (typeof scannedValue === 'string') {
                    parsedScanData = JSON.parse(scannedValue);
                } else if (typeof scannedValue === 'object' && scannedValue !== null) {
                    parsedScanData = scannedValue;
                } else {
                    console.warn("Scanned QR data is not a string or object:", scannedValue);
                    return;
                }

                if (parsedScanData.type === "location" && parsedScanData.data) {
                    const { building, storey, room } = parsedScanData.data;
                    setSelectedBuilding(building ?? null);
                    setSelectedStorey(storey ?? null);
                    setSelectedRoom(room ? { id: room } : null);
                } else {
                    console.warn("Scanned QR is not of type 'location' or data is missing.");
                }
            } catch (e) {
                console.error("Error parsing scanned QR data:", e);
            }
        }
        setIsScannerOpen(false);
    };

    const buildingOptions = [
        { value: null, text: "-bez výběru-" },
        ...(Array.isArray(buildings) ? buildings.map((b) => ({ value: b.id, text: b.text })) : [])
    ];
    const storeyOptions = [
        { value: null, text: "-bez výběru-" },
        ...(Array.isArray(storeys) ? storeys.map((s) => ({ value: s.id, text: s.text })) : [])
    ];
    const roomOptions = [
        { value: null, text: "-bez výběru-" },
        ...(Array.isArray(rooms) ? rooms.map((r) => ({ value: r.id, text: r.text })) : [])
    ];

    const selectedBuildingOption = buildingOptions.find((opt) => opt.value === selectedBuilding) || buildingOptions[0];
    const selectedStoreyOption = storeyOptions.find((opt) => opt.value === selectedStorey) || storeyOptions[0];
    const selectedRoomOption = roomOptions.find((opt) => opt.value === selectedRoom?.id) || roomOptions[0];

    const handleBuildingSelect = (val) => {
        setSelectedBuilding(val.value);
        setSelectedStorey(null);
        setSelectedRoom(null);
        
        if (val.value === null) {
            setSelectedStorey(null);
            setSelectedRoom(null);
        }
    };

    const handleStoreySelect = (val) => {
        setSelectedStorey(val.value);
        setSelectedRoom(null);
        
        if (val.value === null) {
            setSelectedRoom(null);
        }
    };

    const handleRoomSelect = (val) => {
        setSelectedRoom(val.value === null ? null : { id: val.value, text: val.text });
    };

    const handleSave = () => {
        const noLocation = !selectedBuilding && !selectedStorey && !selectedRoom;
        onSave({
            building: selectedBuilding,
            storey: selectedStorey,
            room: selectedRoom?.id,
            noLocation: noLocation,
        });
        onClose();
    };

    return (
        <>
            {isOpen && (
                <CenteredModal isOpen={isOpen} onClose={onClose} title="Umístění" disableClickAway={isScannerOpen}>
                    <div style={modalStack}>
                        <Button icon="qr_code" iconPosition="right" onClick={() => setIsScannerOpen(true)}>
                            Nastavit přes QR kód
                        </Button>
                        <DropdownCard
                            label="Budova"
                            options={buildingOptions}
                            selected={selectedBuildingOption}
                            onSelect={handleBuildingSelect}
                        />
                        <DropdownCard
                            label="Patro"
                            options={storeyOptions}
                            selected={selectedStoreyOption}
                            onSelect={handleStoreySelect}
                            disabled={!selectedBuilding}
                        />
                        <DropdownCard
                            label="Místnost"
                            options={roomOptions}
                            selected={selectedRoomOption}
                            onSelect={handleRoomSelect}
                            disabled={!selectedStorey}
                        />
                        <div style={modalActions}>
                            <Button icon="check" iconPosition="right" onClick={handleSave}>
                                Uložit
                            </Button>
                            <Button
                                variant="secondary"
                                icon="clear"
                                iconPosition="right"
                                onClick={() => {
                                    setSelectedBuilding(null);
                                    setSelectedStorey(null);
                                    setSelectedRoom(null);
                                }}
                            >
                                Vymazat výběr
                            </Button>
                            <Button variant="secondary" icon="close" iconPosition="right" onClick={onClose}>
                                Storno
                            </Button>
                        </div>
                    </div>
                </CenteredModal>
            )}
            {isScannerOpen && (
                <QRScannerModal
                    isOpen={isScannerOpen}
                    onClose={() => setIsScannerOpen(false)}
                    onScan={handleQRScan}
                    validate={(parsed) => {
                        if (parsed?.type === "location" && parsed.data) {
                            const { building, storey, room } = parsed.data;
                            return {
                                valid: true,
                                message: `Naskenováno: ${building || "?"} / ${storey || "?"} / ${room || "?"}`,
                                data: parsed.data,
                            };
                        }
                        return {
                            valid: false,
                            message: "QR kód neobsahuje data o lokaci.",
                        };
                    }}
                />
            )}
        </>
    );
}