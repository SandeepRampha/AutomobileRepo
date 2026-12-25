"use client";

import React, { useMemo, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowDownRight,
  CalendarDays,
  KeyRound,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
} from "lucide-react";
import { ERAS, MAKES, VEHICLES } from "@/data/vehicles";
import type { ListingMode } from "@/types/vehicle";
import {
  addDaysISO,
  findDateConflict,
  formatShortDate,
  getTodayISO,
} from "@/lib/format";
import { useGarage } from "./GarageProvider";
import { VehicleCard } from "./VehicleCard";
import { VehicleLedger } from "./VehicleLedger";
import { HybridCreditCalculator } from "./HybridCreditCalculator";
import { ShowroomReel } from "./ShowroomReel";

type SearchIntent = "acquire" | "rental";
type ModeFilter = "ALL" | ListingMode;
type SortOption = "lot" | "year-asc" | "year-desc" | "price-desc";
type ViewMode = "spread" | "ledger";

const emptySubscribe = () => () => {};

function subscribeMobile(callback: () => void): () => void {
  const mql = window.matchMedia("(max-width: 767px)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getIsMobile(): boolean {
  return window.matchMedia("(max-width: 767px)").matches;
}

export function StorefrontClient() {
  const { getVehicleBookings, filters, updateFilters, resetStoredFilters, theme } =
    useGarage();
  const isDark = theme === "dark";
  const todayISO = useSyncExternalStore(emptySubscribe, getTodayISO, () => "");
  const isMobileViewport = useSyncExternalStore(
    subscribeMobile,
    getIsMobile,
    () => false
  );
  const [manualViewMode, setManualViewMode] = useState<ViewMode | null>(null);
  const viewMode: ViewMode =
    manualViewMode ?? (isMobileViewport ? "spread" : "ledger");
  const setViewMode = (mode: ViewMode) => setManualViewMode(mode);

  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroCopyY = useTransform(heroScroll, [0, 1], ["0%", "14%"]);
  const heroCopyOpacity = useTransform(heroScroll, [0, 0.78], [1, 0.25]);

  // Smooth GPU-composited cursor-reactive gold spotlight (no React re-renders)
  const pointerX = useMotionValue(55);
  const pointerY = useMotionValue(38);
  const smoothX = useSpring(pointerX, { stiffness: 70, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 70, damping: 24 });
  const spotlightBg = useMotionTemplate`radial-gradient(640px circle at ${smoothX}% ${smoothY}%, ${
    isDark ? "rgba(207, 168, 83, 0.11)" : "rgba(181, 141, 56, 0.09)"
  }, transparent 70%)`;

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX.set(((e.clientX - rect.left) / rect.width) * 100);
    pointerY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  const atelierRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: atelierScroll } = useScroll({
    target: atelierRef,
    offset: ["start end", "end start"],
  });
  const plateOneY = useTransform(atelierScroll, [0, 1], [28, -28]);
  const plateTwoY = useTransform(atelierScroll, [0, 1], [-16, 42]);

  const {
    heroIntent,
    selectedEra,
    selectedMake,
    rentalStart,
    rentalEnd,
    dateFilterActive,
    modeFilter,
    sortBy,
  } = filters;

  const setHeroIntent = (val: SearchIntent) => updateFilters({ heroIntent: val });
  const setSelectedEra = (val: string) => updateFilters({ selectedEra: val });
  const setSelectedMake = (val: string) => updateFilters({ selectedMake: val });
  const setRentalStart = (val: string) => updateFilters({ rentalStart: val });
  const setRentalEnd = (val: string) => updateFilters({ rentalEnd: val });
  const setDateFilterActive = (val: boolean) =>
    updateFilters({ dateFilterActive: val });
  const setModeFilter = (val: ModeFilter) => updateFilters({ modeFilter: val });
  const setSortBy = (val: SortOption) => updateFilters({ sortBy: val });

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroIntent === "acquire") {
      updateFilters({ modeFilter: "ALL", dateFilterActive: false });
    } else {
      updateFilters({
        modeFilter: "RENTAL",
        dateFilterActive: Boolean(
          rentalStart && rentalEnd && rentalStart < rentalEnd
        ),
      });
    }
    const el = document.getElementById("collection");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resetFilters = () => {
    resetStoredFilters();
  };

  const filteredVehicles = useMemo(() => {
    const items = VEHICLES.filter((v) => {
      if (modeFilter === "SALE" && v.listingMode === "RENTAL") return false;
      if (modeFilter === "RENTAL" && v.listingMode === "SALE") return false;
      if (modeFilter === "HYBRID" && v.listingMode !== "HYBRID") return false;
      if (selectedEra !== "ALL" && v.era !== selectedEra) return false;
      if (selectedMake !== "ALL" && v.make !== selectedMake) return false;
      return true;
    });

    const sorted = [...items];
    switch (sortBy) {
      case "year-asc":
        sorted.sort((a, b) => a.year - b.year);
        break;
      case "year-desc":
        sorted.sort((a, b) => b.year - a.year);
        break;
      case "price-desc":
        sorted.sort(
          (a, b) =>
            (b.salePrice ?? b.rentalDailyRate ?? 0) -
            (a.salePrice ?? a.rentalDailyRate ?? 0)
        );
        break;
      case "lot":
      default:
        break;
    }
    return sorted;
  }, [modeFilter, selectedEra, selectedMake, sortBy]);

  const hasActiveFilters =
    selectedEra !== "ALL" ||
    selectedMake !== "ALL" ||
    modeFilter !== "ALL" ||
    dateFilterActive;

  const isEditorialDefault =
    viewMode === "spread" &&
    !hasActiveFilters &&
    sortBy === "lot" &&
    filteredVehicles.length === 6;

  const intentContext: "all" | "acquire" | "rental" =
    modeFilter === "RENTAL" || dateFilterActive
      ? "rental"
      : modeFilter === "SALE"
      ? "acquire"
      : "all";

  const getConflictReason = (slug: string): string | null => {
    if (!dateFilterActive || !rentalStart || !rentalEnd || rentalStart >= rentalEnd) {
      return null;
    }
    const vehicle = VEHICLES.find((v) => v.slug === slug);
    if (!vehicle || vehicle.listingMode === "SALE") return null;

    const userRanges = getVehicleBookings(slug).map((b) => ({
      start: b.startDate,
      end: b.endDate,
      reason: `Your booking (${b.referenceCode})`,
    }));

    const conflict = findDateConflict(rentalStart, rentalEnd, [
      ...(vehicle.unavailableRanges ?? []),
      ...userRanges,
    ]);
    return conflict ? conflict.reason : null;
  };

  const tickerItems = useMemo(
    () =>
      [...VEHICLES, ...VEHICLES].map((v, i) => ({
        key: `${v.id}-${i}`,
        label: `${v.lotNumber} · ${v.year} ${v.make} ${v.model} — ${v.chassisNumber}`,
        slug: v.slug,
      })),
    []
  );

  return (
    <div className="bg-canvas">
      {/* PLAIN TYPOGRAPHIC HERO WITH SUBTLE AMBIENT GOLD GLOW */}
      <section
        ref={heroRef}
        onPointerMove={handleHeroPointerMove}
        className="relative overflow-hidden min-h-[76vh] flex flex-col justify-between pt-20 border-b"
        style={{
          backgroundColor: "var(--dl-hero-bg)",
          color: "var(--dl-hero-ink)",
          borderColor: "var(--dl-hero-border)",
        }}
      >
        {/* Slow breathing ambient gold wash */}
        <div
          aria-hidden="true"
          className="ambient-gold-orb pointer-events-none absolute -top-32 right-[-10%] w-[520px] h-[520px] sm:w-[680px] sm:h-[680px] rounded-full blur-3xl"
          style={{
            background: isDark
              ? "radial-gradient(circle, rgba(207, 168, 83, 0.12) 0%, rgba(207, 168, 83, 0) 68%)"
              : "radial-gradient(circle, rgba(181, 141, 56, 0.10) 0%, rgba(181, 141, 56, 0) 68%)",
          }}
        />
        {/* Smooth pointer-tracking spotlight (desktop mouse) */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden md:block"
          style={{ background: spotlightBg }}
        />
        {/* Quiet Editorial Masthead Line */}
        <div
          className="relative z-10 border-b"
          style={{ borderColor: "var(--dl-hero-border)" }}
        >
          <div
            className="mx-auto max-w-7xl px-5 sm:px-8 py-3 flex items-center justify-between gap-4 text-[10px] tabular-mono uppercase tracking-[0.22em]"
            style={{ color: "var(--dl-hero-muted)" }}
          >
            <span>Issue No. 12 · Winter Register</span>
            <span
              className="hidden md:inline font-medium"
              style={{ color: "var(--dl-hero-accent)" }}
            >
              Mayfair · Geneva · Carmel · Florence
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-gold" />
              {VEHICLES.length} Active Mandates
            </span>
          </div>
        </div>

        {/* Hero Asymmetric Typographic Composition */}
        <motion.div
          style={{ y: heroCopyY, opacity: heroCopyOpacity }}
          className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end"
        >
          <div className="lg:col-span-8">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="tabular-mono text-[10.5px] font-medium uppercase tracking-[0.28em] mb-5"
              style={{ color: "var(--dl-hero-accent)" }}
            >
              Private Treaty &amp; Bespoke Grand Touring
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="font-display-serif text-[38px] sm:text-[54px] lg:text-[66px] leading-[1.06] font-semibold tracking-[-0.03em]"
              style={{ color: "var(--dl-hero-ink)" }}
            >
              Built for permanence.
              <br />
              Prepared for the{" "}
              <span
                className="font-medium"
                style={{ color: isDark ? "#DFB96A" : "#9A7426" }}
              >
                open road.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 text-[15px] sm:text-[16px] leading-[1.7] max-w-xl"
              style={{ color: "var(--dl-hero-muted)" }}
            >
              A hybrid collector showroom and touring house presenting verified,
              matching-numbers post-war motorcars — available for discreet
              acquisition or multi-day grand tours.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3"
            >
              <button
                type="button"
                onClick={() => {
                  setViewMode("ledger");
                  document
                    .getElementById("collection")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="ink-underline text-[11px] font-semibold uppercase tracking-[0.18em] cursor-pointer"
                style={{ color: "var(--dl-hero-ink)" }}
              >
                Browse the Ledger
                <ArrowDownRight className="w-3.5 h-3.5 text-gold" />
              </button>
              <Link
                href="/vehicles/1961-jaguar-e-type-series-1"
                className="text-[11px] font-medium uppercase tracking-[0.18em] transition-colors hover:text-gold"
                style={{ color: "var(--dl-hero-muted)" }}
              >
                Featured · 1961 Jaguar E-Type →
              </Link>
            </motion.div>
          </div>

          {/* Right-hand Archival Register Summary */}
          <motion.dl
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.62, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4 grid grid-cols-2 border-t lg:border-t-0 lg:border-l pt-6 lg:pt-0 lg:pl-8 gap-x-6 gap-y-6"
            style={{ borderColor: "var(--dl-hero-border)" }}
          >
            {[
              { label: "Active Lots", value: "06" },
              { label: "Dual Mandate", value: "03" },
              { label: "Era Span", value: "1955–73" },
              { label: "Salons", value: "04" },
            ].map((stat) => (
              <div key={stat.label}>
                <dt
                  className="text-[9.5px] font-semibold uppercase tracking-[0.2em]"
                  style={{ color: "var(--dl-hero-muted)" }}
                >
                  {stat.label}
                </dt>
                <dd
                  className="tabular-mono text-[26px] font-semibold tracking-[-0.02em] mt-1"
                  style={{ color: "var(--dl-hero-ink)" }}
                >
                  {stat.value}
                </dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        {/* Architectural Ruled Command Bar */}
        <div
          className="relative z-10 border-t backdrop-blur-md"
          style={{
            backgroundColor: "var(--dl-hero-bar-bg)",
            borderColor: "var(--dl-hero-border)",
          }}
        >
          <form
            onSubmit={handleHeroSubmit}
            className="mx-auto max-w-7xl px-5 sm:px-8"
          >
            <div
              className="grid grid-cols-1 lg:grid-cols-12 items-stretch divide-y lg:divide-y-0 lg:divide-x"
              style={{ borderColor: "var(--dl-hero-border)" }}
            >
              <div
                className="lg:col-span-3 flex items-stretch py-2 lg:py-0 lg:pr-4"
                role="tablist"
                aria-label="Search intent"
              >
                {(
                  [
                    { id: "acquire", label: "Buy Car", icon: KeyRound },
                    { id: "rental", label: "Rent Car", icon: CalendarDays },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = heroIntent === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setHeroIntent(tab.id)}
                      className="relative flex-1 inline-flex items-center justify-center gap-2 py-3 text-[10.5px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer brass-focus"
                      style={{
                        color: active ? "var(--dl-hero-accent)" : "var(--dl-hero-muted)",
                      }}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{tab.label}</span>
                      {active && (
                        <motion.span
                          layoutId="hero-command-underline"
                          className="absolute bottom-0 inset-x-2 h-[2px] bg-gold"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div
                className={`grid grid-cols-1 sm:grid-cols-2 ${
                  heroIntent === "rental"
                    ? "lg:col-span-7 lg:grid-cols-4"
                    : "lg:col-span-7 lg:grid-cols-2"
                } divide-y sm:divide-y-0 sm:divide-x`}
                style={{ borderColor: "var(--dl-hero-border)" }}
              >
                <div className="py-3 lg:px-4 flex flex-col justify-center">
                  <label
                    htmlFor="hero-era"
                    className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold mb-1"
                  >
                    Era
                  </label>
                  <select
                    id="hero-era"
                    value={selectedEra}
                    onChange={(e) => setSelectedEra(e.target.value)}
                    className="bg-transparent text-[13px] font-medium outline-none cursor-pointer [&>option]:text-[#181818]"
                    style={{ color: "var(--dl-hero-ink)" }}
                  >
                    <option value="ALL">All Eras (1950s–70s)</option>
                    {ERAS.map((era) => (
                      <option key={era} value={era}>
                        {era}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="py-3 sm:px-4 flex flex-col justify-center">
                  <label
                    htmlFor="hero-make"
                    className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold mb-1"
                  >
                    Marque
                  </label>
                  <select
                    id="hero-make"
                    value={selectedMake}
                    onChange={(e) => setSelectedMake(e.target.value)}
                    className="bg-transparent text-[13px] font-medium outline-none cursor-pointer [&>option]:text-[#181818]"
                    style={{ color: "var(--dl-hero-ink)" }}
                  >
                    <option value="ALL">All Marques</option>
                    {MAKES.map((make) => (
                      <option key={make} value={make}>
                        {make}
                      </option>
                    ))}
                  </select>
                </div>

                {heroIntent === "rental" && (
                  <>
                    <div className="py-3 sm:px-4 flex flex-col justify-center">
                      <label
                        htmlFor="hero-start"
                        className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold mb-1"
                      >
                        Pick-Up
                      </label>
                      <input
                        id="hero-start"
                        type="date"
                        value={rentalStart}
                        min={todayISO || undefined}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRentalStart(val);
                          if (val && rentalEnd && val >= rentalEnd) {
                            setRentalEnd(addDaysISO(val, 2));
                          }
                        }}
                        className="bg-transparent text-[12px] tabular-mono outline-none"
                        style={{
                          color: "var(--dl-hero-ink)",
                          colorScheme: isDark ? "dark" : "light",
                        }}
                      />
                    </div>
                    <div className="py-3 sm:px-4 flex flex-col justify-center">
                      <label
                        htmlFor="hero-end"
                        className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold mb-1"
                      >
                        Return
                      </label>
                      <input
                        id="hero-end"
                        type="date"
                        value={rentalEnd}
                        min={
                          rentalStart
                            ? addDaysISO(rentalStart, 1)
                            : todayISO
                            ? addDaysISO(todayISO, 1)
                            : undefined
                        }
                        onChange={(e) => setRentalEnd(e.target.value)}
                        className="bg-transparent text-[12px] tabular-mono outline-none"
                        style={{
                          color: "var(--dl-hero-ink)",
                          colorScheme: isDark ? "dark" : "light",
                        }}
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="lg:col-span-2 py-3 lg:py-0 lg:pl-4 flex items-center">
                <button
                  type="submit"
                  className="w-full h-11 px-4 inline-flex items-center justify-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] bg-gold text-gold-ink hover:bg-gold-hover transition-colors cursor-pointer brass-focus"
                >
                  <Search className="w-3.5 h-3.5" />
                  {heroIntent === "rental" ? "Check Dates" : "Browse"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* KINETIC CHASSIS TICKER */}
      <div className="ticker-wrap bg-soft border-b border-hair overflow-hidden py-3">
        <div className="ticker-track">
          {tickerItems.map((item) => (
            <Link
              key={item.key}
              href={`/vehicles/${item.slug}`}
              className="inline-flex items-center gap-6 pr-6 tabular-mono text-[10.5px] uppercase tracking-[0.2em] text-muted hover:text-heading transition-colors whitespace-nowrap"
            >
              <span>{item.label}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-gold" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>

      {/* COLLECTION: ASYMMETRIC SPREAD + INTERACTIVE LEDGER */}
      <section
        id="collection"
        className="scroll-mt-20 mx-auto max-w-7xl px-5 sm:px-8 py-20 lg:py-28"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-gold/40">
          <div>
            <p className="tabular-mono text-[10.5px] uppercase tracking-[0.24em] text-gold">
              Curated Motorcars · 1955–1973
            </p>
            <h2 className="font-display-serif text-3xl sm:text-4xl lg:text-[44px] font-semibold text-heading mt-2 leading-[1.08] tracking-[-0.025em]">
              The Current Register
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label
                htmlFor="sort-select"
                className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted"
              >
                Order
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-9 px-2.5 bg-transparent border-b border-hair-strong text-[12px] font-medium text-heading focus:border-gold outline-none cursor-pointer"
              >
                <option value="lot">Lot Order</option>
                <option value="year-asc">Earliest First</option>
                <option value="year-desc">Latest First</option>
                <option value="price-desc">Valuation ↓</option>
              </select>
            </div>

            <div
              className="inline-flex border border-hair bg-surface"
              role="group"
              aria-label="Collection view layout"
            >
              <button
                type="button"
                onClick={() => setViewMode("ledger")}
                aria-pressed={viewMode === "ledger"}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  viewMode === "ledger"
                    ? "bg-btn-primary text-btn-primary-ink"
                    : "text-muted hover:text-heading"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                Ledger
              </button>
              <button
                type="button"
                onClick={() => setViewMode("spread")}
                aria-pressed={viewMode === "spread"}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  viewMode === "spread"
                    ? "bg-btn-primary text-btn-primary-ink"
                    : "text-muted hover:text-heading"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Spread
              </button>
            </div>
          </div>
        </div>

        <div className="py-5 mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-hair">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {(
              [
                  { value: "ALL", label: "All Cars", count: VEHICLES.length },
                {
                  value: "SALE",
                  label: "For Sale",
                  count: VEHICLES.filter((v) => v.listingMode !== "RENTAL").length,
                },
                {
                  value: "RENTAL",
                  label: "For Rent",
                  count: VEHICLES.filter((v) => v.listingMode !== "SALE").length,
                },
                {
                  value: "HYBRID",
                  label: "Buy & Rent",
                  count: VEHICLES.filter((v) => v.listingMode === "HYBRID").length,
                },
              ] as const
            ).map((tab) => {
              const active = modeFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => {
                    setModeFilter(tab.value);
                    if (tab.value !== "RENTAL") setDateFilterActive(false);
                  }}
                  className={`relative pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap transition-colors cursor-pointer brass-focus ${
                    active ? "text-heading" : "text-muted hover:text-heading"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`tabular-mono ml-1.5 text-[10px] ${
                      active ? "text-gold" : "text-muted/70"
                    }`}
                  >
                    {tab.count}
                  </span>
                  {active && (
                    <motion.span
                      layoutId="register-filter-underline"
                      className="absolute bottom-0 inset-x-0 h-[2px] bg-gold"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {dateFilterActive && (
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-gold-soft border border-gold/50 text-[11px] tabular-mono text-heading">
                <CalendarDays className="w-3.5 h-3.5 text-gold" />
                {formatShortDate(rentalStart)} → {formatShortDate(rentalEnd)}
              </span>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.15em] text-muted hover:text-heading transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {filteredVehicles.length === 0 ? (
          <div className="py-20 text-center border-t border-b border-hair">
            <p className="font-display-serif text-3xl text-heading">
              No matching motorcars in the current register
            </p>
            <p className="text-[14px] text-muted mt-2">
              Broaden your era or marque selection to view all available chassis.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 px-5 py-2.5 bg-btn-primary text-btn-primary-ink text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer hover:bg-btn-primary-hover transition-colors"
            >
              Restore Full Register
            </button>
          </div>
        ) : viewMode === "ledger" ? (
          <VehicleLedger
            vehicles={filteredVehicles}
            intentContext={intentContext}
            rentalStart={dateFilterActive ? rentalStart : undefined}
            rentalEnd={dateFilterActive ? rentalEnd : undefined}
          />
        ) : isEditorialDefault ? (
          <div className="space-y-14 lg:space-y-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-7">
                <VehicleCard
                  vehicle={filteredVehicles[0]}
                  variant="lead"
                  index={0}
                  intentContext={intentContext}
                />
              </div>
              <div className="lg:col-span-5 lg:pt-12">
                <VehicleCard
                  vehicle={filteredVehicles[3]}
                  variant="standard"
                  index={1}
                  intentContext={intentContext}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              <VehicleCard vehicle={filteredVehicles[1]} index={2} intentContext={intentContext} />
              <VehicleCard vehicle={filteredVehicles[2]} index={3} intentContext={intentContext} />
              <VehicleCard vehicle={filteredVehicles[4]} index={4} intentContext={intentContext} />
            </div>

            <VehicleCard
              vehicle={filteredVehicles[5]}
              variant="feature"
              index={5}
              intentContext={intentContext}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {filteredVehicles.map((vehicle, idx) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                index={idx}
                intentContext={intentContext}
                rentalStart={dateFilterActive ? rentalStart : undefined}
                rentalEnd={dateFilterActive ? rentalEnd : undefined}
                dateConflictReason={getConflictReason(vehicle.slug)}
              />
            ))}
          </div>
        )}
      </section>

      {/* SCROLL-LINKED LOCAL SHOWROOM REEL */}
      <ShowroomReel />

      {/* SCROLL-CHOREOGRAPHED TOURING ATELIER + LIVE HYBRID CALCULATOR */}
      <section
        id="touring-atelier"
        ref={atelierRef}
        className="scroll-mt-20 relative bg-band text-band-ink border-t border-b border-[var(--dl-band-border)] overflow-hidden"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none select-none font-display-serif text-[220px] sm:text-[320px] leading-none absolute -top-12 -right-8"
          style={{ color: "var(--dl-band-watermark)" }}
        >
          GT
        </span>

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 py-24 lg:py-32 grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          <div className="lg:col-span-6 space-y-7">
            <p className="tabular-mono text-[10.5px] uppercase tracking-[0.26em] text-band-accent">
              The Hybrid Mandate
            </p>
            <h2 className="font-display-serif text-3xl sm:text-4xl lg:text-[46px] font-semibold leading-[1.08] tracking-[-0.025em]">
              Live with the machine{" "}
              <span className="font-medium text-band-accent">
                before signing the ledger.
              </span>
            </h2>
            <p className="text-[15px] leading-[1.78] text-band-muted max-w-xl">
              An auction photograph never reveals how a triple-SU straight-six
              breathes up a wet switchback. On any Dual-Mandate motorcar, up to
              three days of charter tariff apply directly toward your private
              treaty settlement.
            </p>

            <HybridCreditCalculator />
          </div>

          <div className="lg:col-span-6 grid grid-cols-12 gap-4 sm:gap-5 items-center">
            <motion.div
              style={{ y: plateOneY }}
              className="col-span-7 relative aspect-[4/5] overflow-hidden border border-gold/25 will-change-transform bg-surface shadow-sm"
            >
              <Image
                src="/images/vehicles/mercedes-300sl.jpg"
                alt="1955 Mercedes-Benz 300SL Gullwing inside the Driveline plaster gallery"
                fill
                sizes="(max-width: 1024px) 60vw, 28vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/70 via-black/25 to-transparent">
                <p className="tabular-mono text-[9.5px] uppercase tracking-[0.18em] text-[#E6C77E]">
                  Lot 04 · Munich
                </p>
                <p className="font-display-serif text-xl text-white">
                  300SL Gullwing
                </p>
              </div>
            </motion.div>

            <motion.div
              style={{ y: plateTwoY }}
              className="col-span-5 relative aspect-[3/4] overflow-hidden border border-gold/25 will-change-transform bg-surface shadow-sm"
            >
              <Image
                src="/images/vehicles/aston-martin-db6.jpg"
                alt="1969 Aston Martin DB6 parked beside a limestone balustrade at dusk"
                fill
                sizes="(max-width: 1024px) 40vw, 22vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/70 via-black/25 to-transparent">
                <p className="tabular-mono text-[9px] uppercase tracking-[0.18em] text-[#E6C77E]">
                  Lot 05 · Hybrid
                </p>
                <p className="font-display-serif text-lg text-white">
                  1969 DB6
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* EDITORIAL HOUSE NOTES */}
      <section id="showroom-ethos" className="scroll-mt-20 bg-canvas">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-gold/40">
            <div>
              <p className="tabular-mono text-[10.5px] uppercase tracking-[0.24em] text-gold">
                Archival Standards
              </p>
              <h2 className="font-display-serif text-4xl sm:text-5xl font-medium text-heading mt-2">
                Notes from the desk
              </h2>
            </div>
            <p className="text-[13.5px] text-muted max-w-sm">
              No brokerage theatre, no anonymous consignment chains — every file
              is built in-house before a chassis enters the register.
            </p>
          </div>

          <div className="divide-y md:divide-y-0 md:divide-x divide-hair grid grid-cols-1 md:grid-cols-3">
            {[
              {
                roman: "I",
                title: "Provenance First",
                detail:
                  "Build cards, crankcase stampings, paint-depth maps, and uninterrupted ownership dossiers are inspected prior to photography.",
              },
              {
                roman: "II",
                title: "Driven, Not Sealed",
                detail:
                  "Static storage degrades fuel injection and seals. Our touring mandates keep historic machinery properly exercised and sorted.",
              },
              {
                roman: "III",
                title: "Quiet Client Ledger",
                detail:
                  "Your shortlist, comparisons, viewing passes, and charter bookings reside solely inside browser Local Storage — zero tracking.",
              },
            ].map((note, idx) => (
              <div
                key={note.roman}
                className={`py-8 md:py-10 ${
                  idx === 0 ? "md:pr-10" : idx === 1 ? "md:px-10" : "md:pl-10"
                }`}
              >
                <span className="font-display-serif text-[42px] leading-none text-gold/80 block mb-4">
                  {note.roman}.
                </span>
                <h3 className="font-display-serif text-[28px] text-heading leading-snug">
                  {note.title}
                </h3>
                <p className="mt-3 text-[14px] leading-[1.72] text-muted">
                  {note.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
