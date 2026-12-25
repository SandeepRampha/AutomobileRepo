"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Database,
  Download,
  FileCheck2,
  Heart,
  MapPin,
  Trash2,
  X,
} from "lucide-react";
import { VEHICLES } from "@/data/vehicles";
import { formatCurrency, formatShortDate, getModeBadgeMeta } from "@/lib/format";
import { useGarage } from "./GarageProvider";

export function SavedGarageDrawer() {
  const {
    isDrawerOpen,
    closeDrawer,
    drawerTab,
    setDrawerTab,
    favorites,
    records,
    recent,
    storageBytes,
    toggleFavorite,
    removeRecord,
    exportLocalBackup,
    clearAllLocalData,
  } = useGarage();

  const [confirmClear, setConfirmClear] = useState(false);

  const handleExport = () => {
    const payload = exportLocalBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = payload.exportedAt.slice(0, 10);
    a.href = url;
    a.download = `driveline-backup-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleConfirmClear = () => {
    clearAllLocalData();
    setConfirmClear(false);
  };

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  const savedVehicles = VEHICLES.filter((v) => favorites.includes(v.slug));
  const recentVehicles = recent
    .map((slug) => VEHICLES.find((v) => v.slug === slug))
    .filter((v): v is (typeof VEHICLES)[number] => Boolean(v));
  const storageLabel =
    storageBytes === 0
      ? "0 KB"
      : storageBytes < 1024
      ? `${storageBytes} B`
      : `${(storageBytes / 1024).toFixed(1)} KB`;

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            key="garage-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.aside
            key="garage-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Saved Garage"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-[460px] bg-canvas border-l border-hair flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 pt-6 pb-5 bg-band text-band-ink flex items-start justify-between border-b border-gold/30">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
                  Private Ledger
                </p>
                <h2 className="font-display-serif text-3xl font-medium tracking-tight mt-1">
                  Saved Garage
                </h2>
                <p className="text-[12px] text-band-muted mt-1">
                  Stored locally in your browser. Zero account required.
                </p>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close Saved Garage"
                className="p-2 text-band-muted hover:text-band-accent border border-[var(--dl-band-border)] rounded-sm transition-colors cursor-pointer brass-focus"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-2 border-b border-hair bg-surface">
              <button
                type="button"
                onClick={() => setDrawerTab("shortlist")}
                className={`py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer border-b-2 ${
                  drawerTab === "shortlist"
                    ? "border-gold text-heading bg-soft/60"
                    : "border-transparent text-muted hover:text-heading"
                }`}
              >
                Shortlist{" "}
                <span className="tabular-mono ml-1 text-gold">
                  ({savedVehicles.length})
                </span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab("passes")}
                className={`py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer border-b-2 ${
                  drawerTab === "passes"
                    ? "border-gold text-heading bg-soft/60"
                    : "border-transparent text-muted hover:text-heading"
                }`}
              >
                Passes &amp; Bookings{" "}
                <span className="tabular-mono ml-1 text-gold">
                  ({records.length})
                </span>
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto editorial-scroll p-6 space-y-4">
              {drawerTab === "shortlist" ? (
                <>
                  {savedVehicles.length === 0 ? (
                    <div className="py-12 px-4 text-center border border-dashed border-hair-strong bg-surface">
                      <Heart className="w-7 h-7 mx-auto text-gold/80 mb-3 stroke-[1.4]" />
                      <p className="font-display-serif text-2xl text-heading">
                        Your shortlist is empty
                      </p>
                      <p className="text-[13px] text-muted mt-2 max-w-[260px] mx-auto leading-relaxed">
                        Save motorcars from the collection to compare chassis specs, pricing, and touring tariffs.
                      </p>
                      <Link
                        href="/#collection"
                        onClick={closeDrawer}
                        className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 bg-btn-primary text-btn-primary-ink text-[11px] font-semibold uppercase tracking-[0.16em] hover:bg-btn-primary-hover transition-colors rounded-sm"
                      >
                        Explore Collection
                        <ArrowRight className="w-3.5 h-3.5 text-gold" />
                      </Link>
                    </div>
                  ) : (
                    savedVehicles.map((vehicle) => {
                      const badge = getModeBadgeMeta(vehicle.listingMode);
                      return (
                        <div
                          key={vehicle.id}
                          className="bg-surface border border-hair overflow-hidden flex flex-col"
                        >
                          <div className="flex gap-4 p-3.5">
                            <Link
                              href={`/vehicles/${vehicle.slug}`}
                              onClick={closeDrawer}
                              className="relative w-28 h-20 shrink-0 overflow-hidden bg-soft"
                            >
                              <Image
                                src={vehicle.image}
                                alt={vehicle.imageAlt}
                                fill
                                sizes="120px"
                                className="object-cover"
                              />
                            </Link>
                            <div className="min-w-0 flex-1 flex flex-col justify-between">
                              <div>
                                <span
                                  className={`inline-block text-[9px] font-semibold tracking-[0.14em] px-1.5 py-0.5 rounded-[2px] ${badge.className}`}
                                >
                                  {badge.label}
                                </span>
                                <Link
                                  href={`/vehicles/${vehicle.slug}`}
                                  onClick={closeDrawer}
                                  className="block font-display-serif text-[19px] leading-tight text-heading hover:text-gold transition-colors mt-1 truncate"
                                >
                                  {vehicle.fullName}
                                </Link>
                              </div>
                              <p className="tabular-mono text-[11px] text-muted">
                                {vehicle.salePriceDisplay
                                  ? vehicle.salePriceDisplay
                                  : ""}
                                {vehicle.salePriceDisplay && vehicle.rentalDailyRate
                                  ? " · "
                                  : ""}
                                {vehicle.rentalDailyRate
                                  ? `${formatCurrency(vehicle.rentalDailyRate)}/day`
                                  : ""}
                              </p>
                            </div>
                          </div>
                          <div className="px-3.5 py-2.5 bg-soft/70 border-t border-hair flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => toggleFavorite(vehicle.slug)}
                              className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted hover:text-[#8E2424] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              Remove
                            </button>
                            <Link
                              href={`/vehicles/${vehicle.slug}`}
                              onClick={closeDrawer}
                              className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-heading hover:text-gold transition-colors"
                            >
                              Open Dossier
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      );
                    })
                  )}

                  {recentVehicles.length > 0 && (
                    <div className="pt-4 mt-4 border-t border-hair space-y-2.5">
                      <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                        <Clock className="w-3 h-3 text-gold" />
                        Recently Viewed
                      </p>
                      <div className="space-y-2">
                        {recentVehicles.slice(0, 4).map((rv) => (
                          <Link
                            key={`recent-${rv.slug}`}
                            href={`/vehicles/${rv.slug}`}
                            onClick={closeDrawer}
                            className="flex items-center gap-3 p-2.5 bg-surface border border-hair hover:border-gold transition-colors"
                          >
                            <div className="relative w-16 h-11 shrink-0 overflow-hidden bg-soft">
                              <Image
                                src={rv.image}
                                alt={rv.imageAlt}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-display-serif text-[17px] leading-tight text-heading truncate">
                                {rv.fullName}
                              </p>
                              <p className="tabular-mono text-[10px] text-muted truncate">
                                {rv.lotNumber} · {rv.chassisNumber}
                              </p>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-gold shrink-0" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : records.length === 0 ? (
                <div className="py-16 px-4 text-center border border-dashed border-hair-strong bg-surface">
                  <FileCheck2 className="w-7 h-7 mx-auto text-gold/80 mb-3 stroke-[1.4]" />
                  <p className="font-display-serif text-2xl text-heading">
                    No active passes yet
                  </p>
                  <p className="text-[13px] text-muted mt-2 max-w-[260px] mx-auto leading-relaxed">
                    Request a private viewing dossier or reserve bespoke touring dates on any vehicle page.
                  </p>
                </div>
              ) : (
                records.map((rec) => (
                  <div
                    key={rec.id}
                    className="bg-surface border border-hair overflow-hidden"
                  >
                    <div className="px-4 py-2.5 bg-band text-band-ink flex items-center justify-between">
                      <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold">
                        {rec.type === "VIEWING"
                          ? "Showroom Visit Pass"
                          : "Car Rental Booking"}
                      </span>
                      <span className="tabular-mono text-[11px] font-medium text-band-ink">
                        {rec.referenceCode}
                      </span>
                    </div>

                    <div className="p-4 space-y-3">
                      <div className="flex gap-3 items-center">
                        <div className="relative w-20 h-14 shrink-0 overflow-hidden bg-soft">
                          <Image
                            src={rec.vehicleImage}
                            alt={rec.vehicleName}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/vehicles/${rec.vehicleSlug}`}
                            onClick={closeDrawer}
                            className="font-display-serif text-[19px] leading-tight text-heading hover:text-gold transition-colors block truncate"
                          >
                            {rec.vehicleName}
                          </Link>
                          <p className="tabular-mono text-[10px] text-muted mt-0.5">
                            CHASSIS {rec.chassisNumber}
                          </p>
                        </div>
                      </div>

                      {rec.type === "VIEWING" ? (
                        <div className="space-y-1.5 text-[12px] text-muted border-t border-hair pt-3">
                          <p className="flex items-center gap-2">
                            <CalendarDays className="w-3.5 h-3.5 text-gold" />
                            <span>
                              {formatShortDate(rec.preferredDate)} ·{" "}
                              {rec.viewingType}
                            </span>
                          </p>
                          <p className="text-ink font-medium">
                            {rec.clientName}{" "}
                            <span className="text-muted font-normal">
                              ({rec.clientEmail})
                            </span>
                          </p>
                          {rec.requestDossier && (
                            <p className="text-[11px] text-heading bg-soft px-2 py-1 inline-block">
                              Car history &amp; papers included
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-1.5 text-[12px] text-muted border-t border-hair pt-3">
                          <p className="flex items-center gap-2">
                            <CalendarDays className="w-3.5 h-3.5 text-gold" />
                            <span>
                              {formatShortDate(rec.startDate)} →{" "}
                              {formatShortDate(rec.endDate)} ({rec.days}{" "}
                              {rec.days === 1 ? "day" : "days"})
                            </span>
                          </p>
                          <p className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-gold" />
                            <span>
                              {rec.pickupLocation}
                              {rec.includeChauffeur ? " · With Driver" : " · Self-Drive"}
                            </span>
                          </p>
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[11px] uppercase tracking-[0.12em]">
                              Total Payable
                            </span>
                            <span className="tabular-mono text-[13px] font-semibold text-heading">
                              {formatCurrency(rec.totalDue)}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="pt-2 border-t border-hair flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => removeRecord(rec.id)}
                          className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted hover:text-[#8E2424] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Cancel Booking
                        </button>
                        <Link
                          href={`/vehicles/${rec.vehicleSlug}`}
                          onClick={closeDrawer}
                          className="text-[10px] font-semibold uppercase tracking-[0.16em] text-heading hover:text-gold transition-colors"
                        >
                          Open Car →
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Local Storage Footer */}
            <div className="px-6 py-4 bg-soft border-t border-hair space-y-3">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-2 text-heading font-medium">
                  <Database className="w-3.5 h-3.5 text-gold" />
                  Browser Local Storage
                </span>
                <span className="tabular-mono text-[10.5px] text-muted">
                  {storageLabel} used
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleExport}
                  className="flex-1 py-2 px-3 bg-surface border border-hair hover:border-gold text-heading text-[10px] font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer rounded-sm brass-focus"
                >
                  <Download className="w-3 h-3 text-gold" />
                  Export JSON
                </button>

                {confirmClear ? (
                  <div className="flex items-center gap-1.5 flex-1">
                    <button
                      type="button"
                      onClick={handleConfirmClear}
                      className="flex-1 py-2 px-2 bg-[#8E2424] text-white text-[10px] font-semibold uppercase tracking-[0.12em] cursor-pointer rounded-sm hover:bg-[#731C1C] transition-colors"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="py-2 px-2.5 bg-surface border border-hair text-muted text-[10px] font-semibold uppercase tracking-[0.12em] cursor-pointer rounded-sm hover:text-heading"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    disabled={storageBytes === 0}
                    className="flex-1 py-2 px-3 bg-surface border border-hair hover:border-[#8E2424] hover:text-[#8E2424] disabled:opacity-45 disabled:cursor-not-allowed text-muted text-[10px] font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer rounded-sm brass-focus"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear All
                  </button>
                )}
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
