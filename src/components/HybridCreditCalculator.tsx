"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { VEHICLES } from "@/data/vehicles";
import { formatCurrency } from "@/lib/format";

export function HybridCreditCalculator() {
  const hybridVehicles = useMemo(
    () => VEHICLES.filter((v) => v.listingMode === "HYBRID"),
    []
  );
  const [selectedSlug, setSelectedSlug] = useState(
    hybridVehicles[0]?.slug ?? ""
  );
  const [days, setDays] = useState(3);

  const vehicle =
    hybridVehicles.find((v) => v.slug === selectedSlug) ?? hybridVehicles[0];

  if (!vehicle) return null;

  const dailyRate = vehicle.rentalDailyRate ?? 0;
  const salePrice = vehicle.salePrice ?? 0;
  const charterTotal = dailyRate * days;
  const creditedDays = Math.min(days, 3);
  const acquisitionCredit = dailyRate * creditedDays;
  const netBalance = Math.max(salePrice - acquisitionCredit, 0);

  return (
    <div className="border-t border-b border-gold/35 py-7 space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="tabular-mono text-[10px] uppercase tracking-[0.22em] text-band-accent">
          Hybrid Credit Ledger
        </span>
        <span className="text-[11px] text-band-muted">
          Up to 3 days credited toward acquisition
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {hybridVehicles.map((v) => {
          const active = v.slug === vehicle.slug;
          return (
            <button
              key={v.slug}
              type="button"
              onClick={() => setSelectedSlug(v.slug)}
              className={`px-3 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                active
                  ? "bg-gold text-gold-ink border-gold"
                  : "border-[var(--dl-band-border)] text-band-muted hover:border-gold hover:text-band-ink"
              }`}
            >
              {v.year} {v.model}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        <div className="flex items-baseline justify-between">
          <label
            htmlFor="credit-days"
            className="text-[11px] uppercase tracking-[0.16em] text-band-muted"
          >
            Charter Duration
          </label>
          <span className="tabular-mono text-[18px] font-medium text-band-ink">
            {days} {days === 1 ? "Day" : "Days"}
          </span>
        </div>
        <input
          id="credit-days"
          type="range"
          min={1}
          max={7}
          step={1}
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="brass-slider"
        />
        <div className="flex justify-between tabular-mono text-[9.5px] text-band-muted">
          <span>1d</span>
          <span>2d</span>
          <span>3d (max credit)</span>
          <span>5d</span>
          <span>7d</span>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-4 pt-3 border-t border-[var(--dl-band-border)]">
        <div>
          <dt className="text-[9.5px] uppercase tracking-[0.14em] text-band-muted">
            Charter Cost
          </dt>
          <dd className="tabular-mono text-[15px] sm:text-[17px] text-band-ink mt-1">
            {formatCurrency(charterTotal)}
          </dd>
        </div>
        <div>
          <dt className="text-[9.5px] uppercase tracking-[0.14em] text-band-accent">
            Treaty Credit
          </dt>
          <dd className="tabular-mono text-[15px] sm:text-[17px] text-band-accent mt-1">
            −{formatCurrency(acquisitionCredit)}
          </dd>
        </div>
        <div>
          <dt className="text-[9.5px] uppercase tracking-[0.14em] text-band-muted">
            Net Balance
          </dt>
          <dd className="tabular-mono text-[15px] sm:text-[17px] text-band-ink mt-1">
            {formatCurrency(netBalance)}
          </dd>
        </div>
      </dl>

      <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
        <Link
          href={`/vehicles/${vehicle.slug}?mode=rental`}
          className="ink-underline text-[11px] font-semibold uppercase tracking-[0.18em] text-band-accent hover:text-band-ink"
        >
          Reserve {vehicle.year} {vehicle.model}
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <span className="tabular-mono text-[10px] text-band-muted uppercase tracking-[0.14em]">
          Guide {vehicle.salePriceDisplay}
        </span>
      </div>
    </div>
  );
}
