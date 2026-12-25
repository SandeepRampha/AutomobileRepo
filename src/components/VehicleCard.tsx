"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Check, Heart, Plus } from "lucide-react";
import type { Vehicle } from "@/types/vehicle";
import { formatCurrency, getModeBadgeMeta } from "@/lib/format";
import { useGarage } from "./GarageProvider";

interface VehicleCardProps {
  vehicle: Vehicle;
  index?: number;
  variant?: "lead" | "standard" | "feature";
  intentContext?: "all" | "acquire" | "rental";
  rentalStart?: string;
  rentalEnd?: string;
  dateConflictReason?: string | null;
}

export function VehicleCard({
  vehicle,
  index = 0,
  variant = "standard",
  intentContext = "all",
  rentalStart,
  rentalEnd,
  dateConflictReason,
}: VehicleCardProps) {
  const { isFavorite, toggleFavorite, isCompared, toggleCompare, hydrated } =
    useGarage();
  const saved = hydrated ? isFavorite(vehicle.slug) : false;
  const compared = hydrated ? isCompared(vehicle.slug) : false;
  const badge = getModeBadgeMeta(vehicle.listingMode);

  const params = new URLSearchParams();
  if (intentContext === "rental" && vehicle.listingMode !== "SALE") {
    params.set("mode", "rental");
    if (rentalStart) params.set("start", rentalStart);
    if (rentalEnd) params.set("end", rentalEnd);
  }
  const query = params.toString();
  const href = `/vehicles/${vehicle.slug}${query ? `?${query}` : ""}`;

  const ctaLabel =
    vehicle.listingMode === "SALE"
      ? "Open Dossier"
      : vehicle.listingMode === "RENTAL"
      ? "Reserve Dates"
      : intentContext === "rental"
      ? "Reserve Dates"
      : "Explore & Reserve";

  if (variant === "feature") {
    return (
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="group bg-surface border-t border-b border-gold/35 grid grid-cols-1 lg:grid-cols-12 items-stretch"
      >
        <Link
          href={href}
          className="relative lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[420px] overflow-hidden bg-soft block"
        >
          <Image
            src={vehicle.image}
            alt={vehicle.imageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <span className="absolute bottom-4 left-4 tabular-mono text-[10px] tracking-[0.18em] uppercase bg-white/90 text-heading backdrop-blur-sm border border-gold/40 px-2.5 py-1">
            {vehicle.lotNumber} · {vehicle.exteriorColor}
          </span>
        </Link>

        <div className="lg:col-span-5 p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span
                className={`px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.16em] ${badge.className}`}
              >
                {badge.label}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleCompare(vehicle.slug)}
                  aria-pressed={compared}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                    compared
                      ? "bg-btn-primary text-btn-primary-ink border-btn-primary"
                      : "border-hair text-muted hover:border-gold hover:text-heading"
                  }`}
                >
                  {compared ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                  Compare
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(vehicle.slug)}
                  aria-label={saved ? "Remove from Saved Garage" : "Save to Saved Garage"}
                  aria-pressed={saved}
                  className={`p-1.5 border transition-colors cursor-pointer ${
                    saved
                      ? "bg-gold border-gold text-gold-ink"
                      : "border-hair text-muted hover:border-gold hover:text-heading"
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
                </button>
              </div>
            </div>

            <p className="tabular-mono text-[11px] uppercase tracking-[0.2em] text-gold mt-6">
              Spotlight Feature · {vehicle.location}
            </p>
            <Link href={href} className="block mt-2">
              <h3 className="font-display-serif text-3xl sm:text-[36px] font-semibold text-heading leading-[1.12] tracking-[-0.025em]">
                {vehicle.year} {vehicle.make}{" "}
                <span className="font-medium">{vehicle.model}</span>
              </h3>
            </Link>
            <p className="mt-4 text-[14.5px] leading-[1.72] text-muted">
              {vehicle.headline}
            </p>

            <dl className="mt-6 pt-5 border-t border-hair grid grid-cols-3 gap-4">
              <div>
                <dt className="text-[9.5px] uppercase tracking-[0.14em] text-muted">
                  Chassis
                </dt>
                <dd className="tabular-mono text-[12px] font-medium text-heading mt-0.5">
                  {vehicle.chassisNumber}
                </dd>
              </div>
              <div>
                <dt className="text-[9.5px] uppercase tracking-[0.14em] text-muted">
                  Engine
                </dt>
                <dd className="tabular-mono text-[12px] font-medium text-heading mt-0.5">
                  {vehicle.displacement}
                </dd>
              </div>
              <div>
                <dt className="text-[9.5px] uppercase tracking-[0.14em] text-muted">
                  Output
                </dt>
                <dd className="tabular-mono text-[12px] font-medium text-heading mt-0.5">
                  {vehicle.horsepower}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-8 pt-5 border-t border-hair flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-0.5">
              {vehicle.salePriceDisplay && (
                <p className="tabular-mono text-[18px] font-semibold text-heading">
                  {vehicle.salePriceDisplay}
                </p>
              )}
              {vehicle.rentalDailyRate && (
                <p className="tabular-mono text-[12.5px] text-gold">
                  or {formatCurrency(vehicle.rentalDailyRate)} / day charter
                </p>
              )}
            </div>
            <Link
              href={href}
              className="ink-underline text-[11px] font-semibold uppercase tracking-[0.18em] text-heading hover:text-gold"
            >
              {ctaLabel}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </motion.article>
    );
  }

  const isLead = variant === "lead";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.48,
        delay: Math.min(index * 0.05, 0.25),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group flex flex-col bg-transparent border-b border-hair pb-6 transition-colors duration-300 hover:border-gold"
    >
      <Link
        href={href}
        className={`relative block w-full overflow-hidden bg-soft ${
          isLead ? "aspect-[16/10]" : "aspect-[16/11]"
        }`}
      >
        <Image
          src={vehicle.image}
          alt={vehicle.imageAlt}
          fill
          sizes={
            isLead
              ? "(max-width: 1024px) 100vw, 58vw"
              : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          }
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
        />
        <div className="absolute inset-0 bg-gold/0 group-hover:bg-gold/6 transition-colors duration-500" />
      </Link>

      <div className="pt-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="tabular-mono text-[10px] font-medium tracking-[0.16em] text-gold shrink-0">
            {vehicle.lotNumber}
          </span>
          <span className="h-3 w-px bg-hair" aria-hidden="true" />
          <span
            className={`px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] truncate ${badge.className}`}
          >
            {badge.label}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => toggleCompare(vehicle.slug)}
            aria-label={
              compared
                ? `Remove ${vehicle.fullName} from compare`
                : `Compare ${vehicle.fullName}`
            }
            aria-pressed={compared}
            className={`inline-flex items-center gap-1 px-2 py-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
              compared
                ? "bg-btn-primary text-btn-primary-ink border-btn-primary"
                : "border-transparent text-muted hover:border-hair hover:text-heading"
            }`}
          >
            {compared ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
            <span className="hidden sm:inline">Compare</span>
          </button>

          <button
            type="button"
            onClick={() => toggleFavorite(vehicle.slug)}
            aria-label={
              saved
                ? `Remove ${vehicle.fullName} from Saved Garage`
                : `Save ${vehicle.fullName} to Saved Garage`
            }
            aria-pressed={saved}
            className={`p-1.5 border transition-colors cursor-pointer ${
              saved
                ? "bg-gold border-gold text-gold-ink"
                : "border-transparent text-muted hover:border-hair hover:text-heading"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
          </button>
        </div>
      </div>

      <div className="mt-2.5">
        <Link href={href} className="block brass-focus">
          <h3
            className={`font-display-serif font-semibold text-heading leading-[1.18] tracking-[-0.02em] group-hover:text-gold transition-colors ${
              isLead ? "text-[28px] sm:text-[34px]" : "text-[21px] sm:text-[23px]"
            }`}
          >
            {vehicle.year} {vehicle.make}{" "}
            <span className="font-medium">{vehicle.model}</span>
          </h3>
        </Link>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full border border-black/15"
              style={{ backgroundColor: vehicle.exteriorSwatch }}
            />
            {vehicle.exteriorColor}
          </span>
          <span className="text-hair-strong">/</span>
          <span className="tabular-mono text-[11px]">{vehicle.chassisNumber}</span>
          <span className="text-hair-strong">/</span>
          <span className="tabular-mono text-[11px]">{vehicle.horsepower}</span>
        </div>

        {isLead && (
          <p className="mt-3 text-[14px] leading-[1.68] text-muted max-w-2xl">
            {vehicle.headline}
          </p>
        )}
      </div>

      {dateConflictReason && (
        <div className="mt-3 px-2.5 py-1.5 bg-gold-soft border-l-2 border-gold text-[11px] text-heading">
          Reserved during selected dates: {dateConflictReason}
        </div>
      )}

      <div className="mt-auto pt-5 flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          {vehicle.salePriceDisplay && (
            <span className="tabular-mono text-[16px] font-semibold text-heading">
              {vehicle.salePriceDisplay}
            </span>
          )}
          {vehicle.rentalDailyRate && (
            <span className="tabular-mono text-[12px] text-gold">
              {formatCurrency(vehicle.rentalDailyRate)}/day
            </span>
          )}
        </div>

        <Link
          href={href}
          className="ink-underline text-[10.5px] font-semibold uppercase tracking-[0.18em] text-heading group-hover:text-gold transition-colors brass-focus"
        >
          {ctaLabel}
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </motion.article>
  );
}
