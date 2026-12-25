"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Heart, Plus } from "lucide-react";
import type { Vehicle } from "@/types/vehicle";
import { formatCurrency, getModeBadgeMeta } from "@/lib/format";
import { useGarage } from "./GarageProvider";

interface VehicleLedgerProps {
  vehicles: Vehicle[];
  intentContext?: "all" | "acquire" | "rental";
  rentalStart?: string;
  rentalEnd?: string;
}

export function VehicleLedger({
  vehicles,
  intentContext = "all",
  rentalStart,
  rentalEnd,
}: VehicleLedgerProps) {
  const { isFavorite, toggleFavorite, isCompared, toggleCompare, hydrated } =
    useGarage();
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const activeVehicle =
    vehicles.find((v) => v.slug === hoveredSlug) ?? vehicles[0] ?? null;

  const buildHref = (v: Vehicle) => {
    const params = new URLSearchParams();
    if (intentContext === "rental" && v.listingMode !== "SALE") {
      params.set("mode", "rental");
      if (rentalStart) params.set("start", rentalStart);
      if (rentalEnd) params.set("end", rentalEnd);
    }
    const q = params.toString();
    return `/vehicles/${v.slug}${q ? `?${q}` : ""}`;
  };

  if (!activeVehicle) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-8 border-t border-gold/40">
        <div className="hidden sm:grid sm:grid-cols-[72px_1.5fr_110px_130px_110px_76px] gap-4 py-3 border-b border-hair text-[9.5px] font-semibold uppercase tracking-[0.2em] text-muted">
          <span>Lot</span>
          <span>Motorcar</span>
          <span>Chassis</span>
          <span>Mandate</span>
          <span className="text-right">Guide / Tariff</span>
          <span className="text-right">Save</span>
        </div>

        <ul className="divide-y divide-hair">
          {vehicles.map((v) => {
            const badge = getModeBadgeMeta(v.listingMode);
            const isActive = activeVehicle.slug === v.slug;
            const saved = hydrated ? isFavorite(v.slug) : false;
            const compared = hydrated ? isCompared(v.slug) : false;
            const href = buildHref(v);

            return (
              <li
                key={v.id}
                onMouseEnter={() => setHoveredSlug(v.slug)}
                onFocus={() => setHoveredSlug(v.slug)}
                className={`group transition-colors duration-200 ${
                  isActive ? "bg-soft/80" : "hover:bg-soft/50"
                }`}
              >
                <div className="grid grid-cols-[1fr_auto] sm:grid-cols-[72px_1.5fr_110px_130px_110px_76px] gap-x-4 gap-y-2 items-center py-4 sm:py-5 px-2 sm:px-3">
                  <span className="hidden sm:block tabular-mono text-[11px] font-medium text-gold">
                    {v.lotNumber}
                  </span>

                  <Link href={href} className="min-w-0 block brass-focus">
                    <span className="sm:hidden tabular-mono text-[9.5px] text-gold block mb-0.5">
                      {v.lotNumber} · {v.chassisNumber}
                    </span>
                    <span className="font-display-serif text-[17px] sm:text-[18px] leading-snug font-semibold text-heading group-hover:text-gold transition-colors block truncate tracking-[-0.015em]">
                      {v.year} {v.make}{" "}
                      <span className="font-medium">{v.model}</span>
                    </span>
                    <span className="text-[11px] text-muted block truncate">
                      {v.exteriorColor} · {v.location}
                    </span>
                  </Link>

                  <span className="hidden sm:block tabular-mono text-[11px] text-muted truncate">
                    {v.chassisNumber}
                  </span>

                  <div className="hidden sm:block">
                    <span
                      className={`inline-block px-2 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.13em] ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div className="text-right tabular-mono">
                    {v.salePriceDisplay && (
                      <p className="text-[12.5px] font-semibold text-heading">
                        {v.salePriceDisplay}
                      </p>
                    )}
                    {v.rentalDailyRate && (
                      <p className="text-[11px] text-gold">
                        {formatCurrency(v.rentalDailyRate)}/d
                      </p>
                    )}
                  </div>

                  <div className="hidden sm:flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => toggleCompare(v.slug)}
                      aria-label={`Compare ${v.fullName}`}
                      aria-pressed={compared}
                      className={`p-1.5 border transition-colors cursor-pointer ${
                        compared
                          ? "bg-btn-primary text-btn-primary-ink border-btn-primary"
                          : "border-transparent text-muted hover:border-hair hover:text-heading"
                      }`}
                    >
                      {compared ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(v.slug)}
                      aria-label={saved ? "Remove from Saved Garage" : "Save to Saved Garage"}
                      aria-pressed={saved}
                      className={`p-1.5 border transition-colors cursor-pointer ${
                        saved
                          ? "bg-gold text-gold-ink border-gold"
                          : "border-transparent text-muted hover:border-hair hover:text-heading"
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`}
                      />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-28 bg-surface border border-hair overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeVehicle.slug}
            initial={{ opacity: 0.25, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-soft">
              <Image
                src={activeVehicle.image}
                alt={activeVehicle.imageAlt}
                fill
                sizes="34vw"
                className="object-cover"
              />
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="tabular-mono text-[10px] uppercase tracking-[0.18em] text-gold">
                  {activeVehicle.lotNumber} · {activeVehicle.year}
                </span>
                <span className="tabular-mono text-[10.5px] text-muted">
                  {activeVehicle.horsepower}
                </span>
              </div>

              <div>
                <h3 className="font-display-serif text-2xl font-semibold text-heading leading-tight tracking-[-0.02em]">
                  {activeVehicle.make}{" "}
                  <span className="font-medium">{activeVehicle.model}</span>
                </h3>
                <p className="text-[13px] text-muted leading-relaxed mt-2">
                  {activeVehicle.headline}
                </p>
              </div>

              <div className="pt-4 border-t border-hair flex items-center justify-between">
                <span className="tabular-mono text-[11px] text-muted">
                  {activeVehicle.transmission}
                </span>
                <Link
                  href={buildHref(activeVehicle)}
                  className="ink-underline text-[10.5px] font-semibold uppercase tracking-[0.16em] text-heading hover:text-gold"
                >
                  Open Dossier <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
