"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Heart,
  MapPin,
  Maximize2,
  ShieldCheck,
  X,
} from "lucide-react";
import type { Vehicle } from "@/types/vehicle";
import { getModeBadgeMeta } from "@/lib/format";
import { useGarage } from "./GarageProvider";
import { ConversionWidget } from "./ConversionWidget";
import { VehicleCard } from "./VehicleCard";

interface VehicleDetailClientProps {
  vehicle: Vehicle;
  relatedVehicles: Vehicle[];
}

export function VehicleDetailClient({
  vehicle,
  relatedVehicles,
}: VehicleDetailClientProps) {
  const searchParams = useSearchParams();
  const modeParam = searchParams.get("mode");
  const startParam = searchParams.get("start") ?? undefined;
  const endParam = searchParams.get("end") ?? undefined;

  const { isFavorite, toggleFavorite, recordRecentlyViewed, hydrated } = useGarage();
  const saved = hydrated ? isFavorite(vehicle.slug) : false;
  const badge = getModeBadgeMeta(vehicle.listingMode);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      recordRecentlyViewed(vehicle.slug);
    }, 0);
    return () => window.clearTimeout(id);
  }, [vehicle.slug, recordRecentlyViewed]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen]);

  const primarySpecs = [
    { label: "Chassis Number", value: vehicle.chassisNumber },
    { label: "Engine Number", value: vehicle.engineNumber },
    { label: "Engine", value: vehicle.engine },
    { label: "Displacement", value: vehicle.displacement },
    { label: "Output", value: vehicle.horsepower },
    { label: "Transmission", value: vehicle.transmission },
    { label: "0–60 mph", value: vehicle.zeroToSixty },
    { label: "Top Speed", value: vehicle.topSpeed },
    { label: "Mileage", value: vehicle.mileage },
    { label: "Interior Hide", value: vehicle.interiorColor },
  ];

  return (
    <div className="bg-canvas pt-24 pb-20">
      {/* Top Breadcrumb Bar */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-hair">
        <Link
          href="/#collection"
          className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted hover:text-heading transition-colors brass-focus rounded-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-gold" />
          Back to Register
        </Link>

        <div className="flex items-center gap-3">
          <span className="tabular-mono text-[11px] uppercase tracking-[0.16em] text-muted">
            {vehicle.lotNumber} · CHASSIS {vehicle.chassisNumber}
          </span>
          <button
            type="button"
            onClick={() => toggleFavorite(vehicle.slug)}
            aria-pressed={saved}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.15em] border rounded-sm transition-all cursor-pointer brass-focus ${
              saved
                ? "bg-gold border-gold text-gold-ink"
                : "bg-surface border-hair text-heading hover:border-gold"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${saved ? "fill-gold" : ""}`} />
            {saved ? "Saved in Garage" : "Save Vehicle"}
          </button>
        </div>
      </div>

      {/* Main Split Content */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-10">
        {/* Heading Block */}
        <div className="max-w-4xl mb-8">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span
              className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] rounded-[2px] ${badge.className}`}
            >
              {badge.label}
            </span>
            {vehicle.matchingNumbers && (
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-heading bg-soft border border-hair px-2.5 py-1 rounded-[2px]">
                <ShieldCheck className="w-3.5 h-3.5 text-gold" />
                Matching Numbers
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-[12px] text-muted">
              <MapPin className="w-3.5 h-3.5 text-gold" />
              {vehicle.location}
            </span>
          </div>

          <h1 className="font-display-serif text-3xl sm:text-4xl lg:text-[46px] font-semibold text-heading leading-[1.12] tracking-[-0.025em]">
            {vehicle.fullName}{" "}
            <span className="font-normal text-muted block sm:inline text-xl sm:text-2xl lg:ml-2">
              {vehicle.variant}
            </span>
          </h1>
          <p className="mt-4 text-[16px] sm:text-[17px] leading-[1.6] text-muted max-w-3xl">
            {vehicle.headline}
          </p>
        </div>

        {/* 12-Col Editorial Layout + Sticky Conversion Widget */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-12">
            {/* Editorial Plate */}
            <div className="relative group bg-soft border border-hair overflow-hidden">
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src={vehicle.image}
                  alt={vehicle.imageAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                />
              </div>

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Expand photograph fullscreen"
                className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-3.5 py-2 bg-band/90 hover:bg-band text-band-ink text-[10px] font-semibold uppercase tracking-[0.16em] border border-gold/50 backdrop-blur-sm transition-colors cursor-pointer rounded-sm brass-focus"
              >
                <Maximize2 className="w-3.5 h-3.5 text-band-accent" />
                Inspect Plate
              </button>

              <div className="px-5 py-3.5 bg-surface border-t border-hair flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                <span className="inline-flex items-center gap-2 text-ink">
                  <span
                    className="w-3 h-3 rounded-full border border-black/15"
                    style={{ backgroundColor: vehicle.exteriorSwatch }}
                  />
                  {vehicle.exteriorColor} over {vehicle.interiorColor}
                </span>
                <span className="tabular-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
                  Archival Studio Plate · Local Asset
                </span>
              </div>
            </div>

            {/* Editorial Narrative & Curator Note */}
            <section className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="h-px w-7 bg-gold" />
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                  The Monograph
                </h2>
              </div>

              <p className="text-[15.5px] leading-[1.82] text-ink">
                {vehicle.editorialSummary}
              </p>

              <blockquote className="bg-surface border-l-2 border-gold border-t border-r border-b border-t-hair border-r-hair border-b-hair p-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold mb-2">
                  Curator&apos;s Note
                </p>
                <p className="font-display-serif text-[17px] leading-[1.6] font-normal text-heading tracking-[-0.005em]">
                  &ldquo;{vehicle.curatorNote}&rdquo;
                </p>
              </blockquote>

              <div className="pt-2">
                <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-muted mb-3.5">
                  Notable Attributes
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {vehicle.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 bg-surface border border-hair p-4 text-[13px] leading-relaxed text-ink"
                    >
                      <Check className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Technical Specification Grid */}
            <section>
              <div className="flex items-center gap-3 mb-5">
                <span className="h-px w-7 bg-gold" />
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                  Technical Specifications
                </h2>
              </div>

              <div className="bg-surface border border-hair">
                <dl className="grid grid-cols-1 sm:grid-cols-2">
                  {primarySpecs.map((spec, idx) => (
                    <div
                      key={spec.label}
                      className={`p-4 sm:p-5 min-w-0 ${
                        idx % 2 === 1 ? "sm:border-l sm:border-hair" : ""
                      } ${idx >= 1 ? "border-t border-hair" : ""} ${
                        idx === 1 ? "sm:border-t-0" : ""
                      }`}
                    >
                      <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                        {spec.label}
                      </dt>
                      <dd className="tabular-mono text-[13.5px] font-medium text-heading mt-1 break-words">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                {/* Extended Archive Specs */}
                <div className="border-t border-hair bg-soft/55 p-5 sm:p-6">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-muted mb-4">
                    Coachwork &amp; Archive Details
                  </p>
                  <dl className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-4">
                    {vehicle.technicalSpecs.map((spec) => (
                      <div key={spec.label}>
                        <dt className="text-[9.5px] uppercase tracking-[0.14em] text-muted">
                          {spec.label}
                        </dt>
                        <dd className="tabular-mono text-[12px] font-medium text-ink mt-0.5">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </section>

            {/* Chassis Provenance Timeline */}
            <section>
              <div className="flex items-center gap-3 mb-6">
                <span className="h-px w-7 bg-gold" />
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                  Chassis Provenance Timeline
                </h2>
              </div>

              <div className="bg-surface border border-hair p-6 sm:p-8">
                <ol className="relative border-l border-gold/45 space-y-8 ml-2">
                  {vehicle.provenance.map((entry, idx) => (
                    <li key={`${entry.year}-${idx}`} className="relative pl-7">
                      <span className="absolute -left-[5.5px] top-1.5 w-2.5 h-2.5 rounded-full bg-gold ring-4 ring-surface border border-gold" />
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="tabular-mono text-[12.5px] font-semibold text-gold">
                          {entry.year}
                        </span>
                        <span className="text-[11px] uppercase tracking-[0.14em] text-muted">
                          {entry.location}
                        </span>
                      </div>
                      <h3 className="font-display-serif text-[23px] text-heading mt-0.5">
                        {entry.title}
                      </h3>
                      <p className="text-[13.5px] leading-[1.68] text-muted mt-1">
                        {entry.detail}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          </div>

          {/* Sticky Right-Hand Conversion Widget */}
          <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-28">
            <ConversionWidget
              vehicle={vehicle}
              initialMode={modeParam === "rental" ? "rental" : "sale"}
              initialStart={startParam}
              initialEnd={endParam}
            />
          </aside>
        </div>

        {/* Related Motorcars */}
        <section className="mt-24 pt-14 border-t border-hair">
          <div className="flex items-end justify-between mb-8 gap-4">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold">
                Continue Exploring
              </p>
              <h2 className="font-display-serif text-3xl sm:text-4xl text-heading mt-1">
                Further lots in the register
              </h2>
            </div>
            <Link
              href="/#collection"
              className="text-[11px] font-semibold uppercase tracking-[0.16em] text-heading hover:text-gold border-b border-gold pb-0.5 transition-colors"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {relatedVehicles.map((v, idx) => (
              <VehicleCard key={v.id} vehicle={v} index={idx} />
            ))}
          </div>
        </section>
      </div>

      {/* Fullscreen Plate Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 bg-band/95 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`${vehicle.fullName} fullscreen plate`}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen view"
              className="absolute top-6 right-6 p-2.5 text-band-ink border border-gold/50 hover:border-gold-hover hover:text-band-accent rounded-sm cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              className="relative w-full max-w-6xl aspect-[16/9]"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={vehicle.image}
                alt={vehicle.imageAlt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            <p className="absolute bottom-6 inset-x-0 text-center tabular-mono text-[11px] uppercase tracking-[0.18em] text-band-accent">
              {vehicle.fullName} · {vehicle.exteriorColor} · Chassis{" "}
              {vehicle.chassisNumber}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
