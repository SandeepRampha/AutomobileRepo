"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Menu, Moon, Sun, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useGarage } from "./GarageProvider";

export function BrandMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3">
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="26"
          height="26"
          rx="1"
          stroke="var(--dl-gold)"
          strokeWidth="1.25"
        />
        <path
          d="M8.5 7.5H14.5C18.0899 7.5 21 10.4101 21 14C21 17.5899 18.0899 20.5 14.5 20.5H8.5V7.5Z"
          stroke={inverse ? "var(--dl-band-ink)" : "var(--dl-heading)"}
          strokeWidth="1.35"
        />
        <line
          x1="8.5"
          y1="14"
          x2="17"
          y2="14"
          stroke="var(--dl-gold)"
          strokeWidth="1.25"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display-serif text-[19px] sm:text-[22px] font-semibold tracking-[0.14em] uppercase ${
            inverse ? "text-band-ink" : "text-heading"
          }`}
        >
          Driveline
        </span>
        <span
          className={`text-[8px] sm:text-[9px] font-medium tracking-[0.22em] uppercase mt-0.5 ${
            inverse ? "text-band-accent" : "text-muted"
          }`}
        >
          Showroom &amp; Touring
        </span>
      </span>
    </span>
  );
}

const NAV_LINKS = [
  { href: "/#collection", label: "Collection" },
  { href: "/#touring-atelier", label: "Hybrid Credit" },
  { href: "/#showroom-ethos", label: "Provenance" },
];

export function Navbar() {
  const { favorites, records, hydrated, theme, toggleTheme, openDrawer } =
    useGarage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 36);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isDark = hydrated && theme === "dark";
  const totalSaved = hydrated ? favorites.length + records.length : 0;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 border-b border-hair ${
        scrolled || mobileOpen ? "bg-canvas/95 backdrop-blur-md" : "bg-canvas"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 h-20 flex items-center justify-between gap-3">
        <Link href="/" className="brass-focus rounded-sm shrink-0">
          <BrandMark />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[11.5px] font-medium uppercase tracking-[0.18em] text-ink/78 hover:text-gold transition-colors brass-focus rounded-sm"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Dark Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="w-9 h-9 inline-flex items-center justify-center border border-hair bg-surface text-heading hover:border-gold hover:text-gold transition-colors cursor-pointer brass-focus rounded-[2px]"
          >
            {isDark ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              openDrawer(
                favorites.length > 0 || records.length === 0
                  ? "shortlist"
                  : "passes"
              )
            }
            aria-label="Open Saved Garage drawer"
            className="group inline-flex items-center gap-2 px-3 sm:px-4 h-9 text-[11px] font-semibold uppercase tracking-[0.16em] transition-all cursor-pointer brass-focus rounded-[2px] border border-hair-strong bg-surface text-heading hover:bg-btn-primary hover:border-btn-primary hover:text-btn-primary-ink"
          >
            <Bookmark className="w-3.5 h-3.5 text-gold group-hover:text-current transition-colors" />
            <span className="hidden sm:inline">Garage</span>
            <span
              className={`tabular-mono inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[10px] font-semibold transition-colors ${
                totalSaved > 0
                  ? "bg-btn-primary text-btn-primary-ink group-hover:bg-white/20"
                  : "bg-soft text-muted group-hover:bg-white/20 group-hover:text-btn-primary-ink"
              }`}
            >
              {totalSaved}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="md:hidden w-9 h-9 inline-flex items-center justify-center rounded-[2px] border border-hair text-heading bg-surface cursor-pointer brass-focus"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            aria-label="Mobile navigation"
            className="md:hidden bg-canvas border-b border-hair overflow-hidden"
          >
            <div className="px-5 py-5 flex flex-col gap-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-[12px] font-semibold uppercase tracking-[0.18em] text-heading py-1"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
