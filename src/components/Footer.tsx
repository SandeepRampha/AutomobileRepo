import React from "react";
import Link from "next/link";
import { BrandMark } from "./Navbar";
import { LiveSalonClocks } from "./LiveSalonClocks";

export function Footer() {
  return (
    <footer className="bg-band text-band-ink border-t border-[var(--dl-band-border)]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 lg:py-20 space-y-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          <div className="md:col-span-6 space-y-5">
            <BrandMark inverse />
            <p className="font-display-serif text-2xl sm:text-[26px] text-band-muted leading-snug max-w-md">
              Motorcars chosen for permanence, prepared to be driven across continents.
            </p>
          </div>

          <div className="md:col-span-3 space-y-4">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-band-accent">
              Directory
            </h3>
            <ul className="space-y-2.5 text-[13px] text-band-muted">
              <li>
                <Link href="/#collection" className="hover:text-band-accent transition-colors">
                  The Register
                </Link>
              </li>
              <li>
                <Link href="/#touring-atelier" className="hover:text-band-accent transition-colors">
                  Hybrid Charter Credit
                </Link>
              </li>
              <li>
                <Link href="/#showroom-ethos" className="hover:text-band-accent transition-colors">
                  Provenance Standards
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-4">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-band-accent">
              Private Desk
            </h3>
            <ul className="space-y-2.5 text-[13px] text-band-muted">
              <li>desk@driveline-atelier.example</li>
              <li className="tabular-mono">+44 20 7946 0192</li>
              <li className="text-[12px] opacity-80">
                Private viewings by appointment
              </li>
            </ul>
          </div>
        </div>

        <LiveSalonClocks />

        <div className="pt-8 border-t border-[var(--dl-band-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] text-band-muted">
          <p>© 2026 Driveline Heritage Motors. All rights reserved.</p>
          <p className="tabular-mono tracking-[0.12em] uppercase">
            Self-Contained Client Archive · Local Storage Enabled
          </p>
        </div>
      </div>
    </footer>
  );
}
