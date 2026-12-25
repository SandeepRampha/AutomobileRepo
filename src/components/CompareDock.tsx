"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Scale, Trash2, X } from "lucide-react";
import { VEHICLES } from "@/data/vehicles";
import { formatCurrency, getModeBadgeMeta } from "@/lib/format";
import { useGarage } from "./GarageProvider";

const COMPARE_ROWS: {
  label: string;
  render: (v: (typeof VEHICLES)[number]) => string;
  mono?: boolean;
}[] = [
  { label: "Mandate", render: (v) => getModeBadgeMeta(v.listingMode).label },
  { label: "Year / Era", render: (v) => `${v.year} (${v.era})`, mono: true },
  { label: "Chassis No.", render: (v) => v.chassisNumber, mono: true },
  { label: "Engine", render: (v) => v.engine },
  { label: "Displacement", render: (v) => v.displacement, mono: true },
  { label: "Output", render: (v) => v.horsepower, mono: true },
  { label: "0–60 mph", render: (v) => v.zeroToSixty, mono: true },
  { label: "Top Speed", render: (v) => v.topSpeed, mono: true },
  { label: "Transmission", render: (v) => v.transmission },
  { label: "Mileage", render: (v) => v.mileage, mono: true },
  { label: "Exterior", render: (v) => v.exteriorColor },
  { label: "Interior", render: (v) => v.interiorColor },
  { label: "Salon Location", render: (v) => v.location },
  {
    label: "Private Treaty",
    render: (v) => v.salePriceDisplay ?? "Charter Only",
    mono: true,
  },
  {
    label: "Daily Tariff",
    render: (v) =>
      v.rentalDailyRate ? `${formatCurrency(v.rentalDailyRate)} / day` : "Sale Only",
    mono: true,
  },
];

export function CompareDock() {
  const {
    compare,
    hydrated,
    isCompareOpen,
    openCompare,
    closeCompare,
    toggleCompare,
    clearCompare,
  } = useGarage();

  useEffect(() => {
    if (!isCompareOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCompare();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isCompareOpen, closeCompare]);

  const comparedVehicles = hydrated
    ? compare
        .map((slug) => VEHICLES.find((v) => v.slug === slug))
        .filter((v): v is (typeof VEHICLES)[number] => Boolean(v))
    : [];

  return (
    <>
      {/* Floating Bottom Compare Tray */}
      <AnimatePresence>
        {comparedVehicles.length > 0 && !isCompareOpen && (
          <motion.div
            key="compare-tray"
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-4 sm:bottom-6 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-40 sm:min-w-[540px] max-w-2xl bg-band text-band-ink border border-gold/55 shadow-2xl px-4 py-3 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Scale className="w-4 h-4 text-gold shrink-0 hidden sm:block" />
              <div className="flex items-center gap-2 min-w-0">
                {comparedVehicles.map((v) => (
                  <div
                    key={v.slug}
                    className="flex items-center gap-2 bg-band-elevated border border-[var(--dl-band-border)] pl-1 pr-2 py-1 min-w-0"
                  >
                    <div className="relative w-10 h-7 shrink-0 overflow-hidden bg-black/20">
                      <Image
                        src={v.image}
                        alt={v.fullName}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <span className="text-[11px] font-medium truncate max-w-[100px] sm:max-w-[130px]">
                      {v.year} {v.model}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleCompare(v.slug)}
                      aria-label={`Remove ${v.fullName} from compare`}
                      className="text-white/55 hover:text-band-accent cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                {comparedVehicles.length === 1 && (
                  <span className="text-[10.5px] text-band-muted hidden sm:inline">
                    Select one more lot…
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={openCompare}
                disabled={comparedVehicles.length < 2}
                className="px-3.5 py-2 bg-gold text-gold-ink disabled:opacity-40 disabled:cursor-not-allowed text-[10px] font-semibold uppercase tracking-[0.16em] hover:bg-gold-hover transition-colors cursor-pointer"
              >
                Compare
              </button>
              <button
                type="button"
                onClick={clearCompare}
                aria-label="Clear comparison"
                className="p-2 text-white/60 hover:text-white transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {isCompareOpen && comparedVehicles.length === 2 && (
          <motion.div
            key="compare-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCompare}
            role="dialog"
            aria-modal="true"
            aria-label="Side-by-Side Chassis Comparison"
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-canvas border border-hair w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-5 bg-band text-band-ink flex items-center justify-between border-b border-gold/40">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
                    Specification Sheet
                  </p>
                  <h2 className="font-display-serif text-3xl font-medium mt-0.5 leading-none">
                    Side-by-Side Comparison
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeCompare}
                  aria-label="Close comparison"
                  className="p-2 border border-[var(--dl-band-border)] text-band-ink/85 hover:text-band-accent hover:border-gold-hover transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-y-auto editorial-scroll">
                {/* Plates Header */}
                <div className="grid grid-cols-2 sm:grid-cols-[180px_1fr_1fr] bg-surface border-b border-hair">
                  <div className="hidden sm:flex items-end p-5 text-[10px] uppercase tracking-[0.18em] text-muted">
                    Selected Lots
                  </div>
                  {comparedVehicles.map((v, idx) => (
                    <div
                      key={v.slug}
                      className={`p-4 sm:p-5 ${
                        idx === 1 ? "border-l border-hair" : "sm:border-l sm:border-hair"
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-soft mb-3">
                        <Image
                          src={v.image}
                          alt={v.imageAlt}
                          fill
                          sizes="320px"
                          className="object-cover"
                        />
                      </div>
                      <p className="tabular-mono text-[10px] uppercase tracking-[0.16em] text-gold">
                        {v.lotNumber}
                      </p>
                      <h3 className="font-display-serif text-xl sm:text-2xl text-heading leading-tight mt-0.5">
                        {v.fullName}
                      </h3>
                      <Link
                        href={`/vehicles/${v.slug}`}
                        onClick={closeCompare}
                        className="ink-underline mt-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-heading hover:text-gold"
                      >
                        Open Dossier <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  ))}
                </div>

                {/* Spec Rows */}
                <div className="divide-y divide-hair">
                  {COMPARE_ROWS.map((row) => {
                    const left = row.render(comparedVehicles[0]);
                    const right = row.render(comparedVehicles[1]);
                    const differs = left !== right;
                    return (
                      <div
                        key={row.label}
                        className="grid grid-cols-2 sm:grid-cols-[180px_1fr_1fr] bg-surface hover:bg-soft/55 transition-colors"
                      >
                        <div className="col-span-2 sm:col-span-1 px-4 sm:px-5 pt-3 sm:py-3.5 pb-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                          {row.label}
                        </div>
                        <div
                          className={`px-4 sm:px-5 py-2.5 sm:py-3.5 text-[12.5px] sm:border-l border-hair ${
                            row.mono ? "tabular-mono" : ""
                          } ${differs ? "text-heading font-medium" : "text-muted"}`}
                        >
                          {left}
                        </div>
                        <div
                          className={`px-4 sm:px-5 py-2.5 sm:py-3.5 text-[12.5px] border-l border-hair ${
                            row.mono ? "tabular-mono" : ""
                          } ${differs ? "text-heading font-medium" : "text-muted"}`}
                        >
                          {right}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
