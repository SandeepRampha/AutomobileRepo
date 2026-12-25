"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface WireWheelProps {
  size?: number;
  variant?: "dark" | "light";
  speed?: "slow" | "normal" | "fast";
  className?: string;
}

export function WireWheel({
  size = 56,
  speed = "normal",
  className = "",
}: WireWheelProps) {
  const rimStroke = "var(--dl-wheel-rim)";
  const tireStroke = "var(--dl-wheel-tire)";
  const spokeStroke = "var(--dl-wheel-spoke)";
  const innerRingStroke = "var(--dl-wheel-rim)";
  const spinnerFill = "var(--dl-wheel-rim)";
  const spinnerCenter = "var(--dl-wheel-center)";

  const durationClass =
    speed === "fast"
      ? "wheel-spin-fast"
      : speed === "slow"
      ? "wheel-spin-slow"
      : "wheel-spin-normal";

  const angles = Array.from({ length: 18 }, (_, i) => i * 20);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="status"
      aria-label="Loading"
      className={`${durationClass} shrink-0 ${className}`}
    >
      <circle cx="50" cy="50" r="46" stroke={tireStroke} strokeWidth="6.5" />
      <circle
        cx="50"
        cy="50"
        r="46"
        stroke={rimStroke}
        strokeWidth="0.75"
        strokeDasharray="18 32"
        strokeOpacity="0.45"
      />
      <circle cx="50" cy="50" r="39.5" stroke={rimStroke} strokeWidth="2.4" />
      <circle
        cx="50"
        cy="50"
        r="35.5"
        stroke={innerRingStroke}
        strokeWidth="0.9"
        strokeOpacity="0.65"
      />
      <g stroke={spokeStroke} strokeWidth="0.95" strokeLinecap="round">
        {angles.map((deg) => {
          const rad1 = ((deg - 10) * Math.PI) / 180;
          const rad2 = ((deg + 16) * Math.PI) / 180;
          return (
            <line
              key={`a-${deg}`}
              x1={(50 + Math.cos(rad1) * 14.5).toFixed(2)}
              y1={(50 + Math.sin(rad1) * 14.5).toFixed(2)}
              x2={(50 + Math.cos(rad2) * 35.5).toFixed(2)}
              y2={(50 + Math.sin(rad2) * 35.5).toFixed(2)}
            />
          );
        })}
        {angles.map((deg) => {
          const rad1 = ((deg + 10) * Math.PI) / 180;
          const rad2 = ((deg - 16) * Math.PI) / 180;
          return (
            <line
              key={`b-${deg}`}
              x1={(50 + Math.cos(rad1) * 14.5).toFixed(2)}
              y1={(50 + Math.sin(rad1) * 14.5).toFixed(2)}
              x2={(50 + Math.cos(rad2) * 35.5).toFixed(2)}
              y2={(50 + Math.sin(rad2) * 35.5).toFixed(2)}
              strokeOpacity="0.6"
            />
          );
        })}
      </g>
      <circle
        cx="50"
        cy="50"
        r="14.5"
        fill="var(--dl-wheel-hub-fill)"
        stroke={rimStroke}
        strokeWidth="1.8"
      />
      <g fill={spinnerFill}>
        {[0, 120, 240].map((deg) => (
          <path
            key={deg}
            d="M47.6 50 L48.8 39.2 C49.1 38.2 50.9 38.2 51.2 39.2 L52.4 50 Z"
            transform={`rotate(${deg} 50 50)`}
          />
        ))}
        <circle cx="50" cy="50" r="6.2" />
      </g>
      <circle cx="50" cy="50" r="2.7" fill={spinnerCenter} />
    </svg>
  );
}

interface WireWheelLoaderProps {
  label?: string;
  sublabel?: string;
  fullScreen?: boolean;
  size?: number;
}

export function WireWheelLoader({
  label = "Preparing the Register",
  sublabel = "Driveline Heritage Motors",
  fullScreen = false,
  size = 76,
}: WireWheelLoaderProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-5 px-6 text-center bg-canvas text-heading ${
        fullScreen ? "fixed inset-0 z-[100]" : "min-h-[60vh] w-full py-24"
      }`}
    >
      <div className="relative flex items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute rounded-full border border-gold/25"
          style={{ width: size + 24, height: size + 24 }}
        />
        <WireWheel size={size} variant="light" speed="normal" />
      </div>

      <div className="space-y-1.5">
        <p className="font-display-serif text-[26px] font-medium tracking-[0.04em] leading-none">
          {label}
        </p>
        <p className="tabular-mono text-[10px] uppercase tracking-[0.26em] text-gold">
          {sublabel}
        </p>
      </div>
    </div>
  );
}

export function WheelPreloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 950);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="driveline-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] bg-canvas text-heading flex flex-col items-center justify-center px-6"
          role="status"
          aria-live="polite"
          aria-label="Loading Driveline"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-6"
          >
            <div className="relative flex items-center justify-center">
              <span
                aria-hidden="true"
                className="absolute w-28 h-28 rounded-full border border-gold/30"
              />
              <WireWheel size={86} variant="light" speed="fast" />
            </div>

            <div className="text-center space-y-2">
              <p className="font-display-serif text-[32px] sm:text-[38px] font-semibold tracking-[0.2em] uppercase leading-none text-heading">
                Driveline
              </p>
              <p className="tabular-mono text-[10px] uppercase tracking-[0.28em] text-gold">
                Showroom &amp; Grand Touring
              </p>
            </div>

            <div className="w-44 h-px bg-hair overflow-hidden">
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "0%" }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-gold"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
