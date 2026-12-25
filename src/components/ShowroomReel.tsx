"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AnimatePresence,
  MotionValue,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import { VEHICLES } from "@/data/vehicles";
import type { Vehicle } from "@/types/vehicle";
import { formatCurrency } from "@/lib/format";

const REEL_SLUGS = [
  "1955-mercedes-benz-300sl-gullwing",
  "1973-porsche-911-carrera-rs",
  "1971-ferrari-dino-246-gt",
] as const;

const REEL_VEHICLES: Vehicle[] = REEL_SLUGS.map((slug) =>
  VEHICLES.find((v) => v.slug === slug)
).filter((v): v is Vehicle => Boolean(v));

interface ReelSlideProps {
  vehicle: Vehicle;
  index: number;
  progress: MotionValue<number>;
}

/**
 * Stacked over-layer crossfade: slide 0 stays permanently opaque as the base
 * layer while slides 1 and 2 dissolve smoothly on top, mathematically ensuring
 * zero dark dips or blank gaps at any scroll position.
 */
function ReelSlide({ vehicle, index, progress }: ReelSlideProps) {
  const opacity = useTransform(
    progress,
    index === 0 ? [0, 1] : index === 1 ? [0.22, 0.42] : [0.6, 0.8],
    index === 0 ? [1, 1] : [0, 1]
  );

  const scale = useTransform(
    progress,
    index === 0 ? [0, 0.45] : index === 1 ? [0.2, 0.82] : [0.58, 1],
    [1.06, 1.0]
  );

  return (
    <motion.div
      style={{ opacity, scale, zIndex: index + 1 }}
      className="absolute inset-0 will-change-transform bg-[#0B0D10]"
      aria-hidden="true"
    >
      <Image
        src={vehicle.image}
        alt={vehicle.imageAlt}
        fill
        sizes="100vw"
        priority
        className="object-cover object-center"
      />
    </motion.div>
  );
}

export function ShowroomReel() {
  const containerRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const total = REEL_VEHICLES.length;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = latest < 0.32 ? 0 : latest < 0.7 ? 1 : 2;
    setActiveIndex((prev) => (prev === next ? prev : next));
  });

  const activeVehicle = REEL_VEHICLES[activeIndex] ?? REEL_VEHICLES[0];

  const jumpToSlide = (index: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const absoluteTop = window.scrollY + rect.top;
    const scrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
    const targetProgress = index === 0 ? 0.05 : index === 1 ? 0.48 : 0.9;
    window.scrollTo({
      top: absoluteTop + scrollable * targetProgress,
      behavior: "smooth",
    });
  };

  const skipReel = () => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const absoluteBottom = window.scrollY + rect.bottom;
    window.scrollTo({ top: absoluteBottom, behavior: "smooth" });
  };

  return (
    <section
      id="showroom-reel"
      ref={containerRef}
      aria-label="Showroom Reel"
      className="relative h-[220vh] bg-[#0B0D10]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#0B0D10]">
        {/* Stacked opaque cross-fading local plates */}
        {REEL_VEHICLES.map((vehicle, idx) => (
          <ReelSlide
            key={vehicle.id}
            vehicle={vehicle}
            index={idx}
            progress={scrollYProgress}
          />
        ))}

        {/* Cinematic gradient vignettes (above all slide layers) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-black/55 via-transparent to-black/78"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-black/55 via-transparent to-black/25"
        />

        {/* Top Reel Bar */}
        <div className="relative z-20 mx-auto max-w-7xl px-5 sm:px-8 pt-24 sm:pt-28 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-3 text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-[0.22em] text-white/85">
            <span className="w-1.5 h-1.5 rounded-full bg-[#CFA853]" />
            <span>Showroom Reel</span>
            <span className="text-white/35">|</span>
            <span className="tabular-mono text-[#E3C278]">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>
          </div>

          <button
            type="button"
            onClick={skipReel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/75 hover:text-[#E3C278] border border-white/20 hover:border-[#CFA853]/60 backdrop-blur-sm transition-colors cursor-pointer"
          >
            Skip
            <ArrowDown className="w-3 h-3" />
          </button>
        </div>

        {/* Bottom Caption & Filmstrip Controls */}
        <div className="absolute inset-x-0 bottom-0 z-20 pb-8 sm:pb-12 pt-16">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="min-h-[126px] flex flex-col justify-end max-w-xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeVehicle.slug}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-2.5"
                >
                  <p className="tabular-mono text-[10.5px] uppercase tracking-[0.22em] text-[#E3C278]">
                    {activeVehicle.lotNumber} · {activeVehicle.exteriorColor} ·{" "}
                    {activeVehicle.location}
                  </p>
                  <h2 className="font-display-serif text-3xl sm:text-4xl lg:text-[46px] font-semibold leading-[1.08] tracking-[-0.025em] text-white">
                    {activeVehicle.fullName}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-white/80 tabular-mono">
                    <span>{activeVehicle.displacement}</span>
                    <span>{activeVehicle.horsepower}</span>
                    <span>
                      {activeVehicle.salePriceDisplay ??
                        `${formatCurrency(activeVehicle.rentalDailyRate ?? 0)} / day`}
                    </span>
                    <Link
                      href={`/vehicles/${activeVehicle.slug}`}
                      className="ink-underline text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#E3C278] hover:text-white ml-1"
                    >
                      Open Car <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Interactive Filmstrip Step Bars */}
            <div
              className="flex items-center gap-2 shrink-0"
              role="tablist"
              aria-label="Showroom reel frames"
            >
              {REEL_VEHICLES.map((v, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={v.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Jump to ${v.fullName}`}
                    onClick={() => jumpToSlide(idx)}
                    className="group py-2 cursor-pointer focus-visible:outline-none"
                  >
                    <span
                      className={`block h-[2px] transition-all duration-300 ${
                        isActive
                          ? "w-10 bg-[#CFA853]"
                          : "w-5 bg-white/35 group-hover:bg-white/75"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
