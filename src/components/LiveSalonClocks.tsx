"use client";

import React, { useEffect, useState } from "react";

interface SalonClock {
  city: string;
  address: string;
  timeZone: string;
  openHour: number;
  closeHour: number;
}

const SALONS: SalonClock[] = [
  { city: "London", address: "14 Mount Row, Mayfair", timeZone: "Europe/London", openHour: 9, closeHour: 18 },
  { city: "Geneva", address: "Rue du Rhône 68", timeZone: "Europe/Zurich", openHour: 9, closeHour: 18 },
  { city: "Carmel", address: "Ocean Avenue Pavilion", timeZone: "America/Los_Angeles", openHour: 10, closeHour: 18 },
  { city: "Florence", address: "Via Tornabuoni 9", timeZone: "Europe/Rome", openHour: 10, closeHour: 19 },
];

function formatSalonTime(now: Date, timeZone: string): { time: string; hour: number } {
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "numeric",
      hour12: false,
    }).format(now)
  );
  return { time, hour };
}

export function LiveSalonClocks() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const initId = window.setTimeout(tick, 0);
    const intervalId = window.setInterval(tick, 30_000);
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5">
      {SALONS.map((salon) => {
        const reading = now ? formatSalonTime(now, salon.timeZone) : null;
        const isOpen =
          reading !== null &&
          reading.hour >= salon.openHour &&
          reading.hour < salon.closeHour;

        return (
          <div
            key={salon.city}
            className="border-t border-[var(--dl-band-border)] pt-3.5 space-y-1"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-band-ink">
                {salon.city}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.14em] text-band-muted">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    reading === null
                      ? "bg-gold/30"
                      : isOpen
                      ? "bg-[#3FA36C]"
                      : "bg-gold"
                  }`}
                />
                {reading === null ? "Salon" : isOpen ? "Open" : "By Appt."}
              </span>
            </div>
            <p className="tabular-mono text-[15px] text-band-accent">
              {reading ? reading.time : "--:--"}
            </p>
            <p className="text-[12px] text-band-muted leading-snug">
              {salon.address}
            </p>
          </div>
        );
      })}
    </div>
  );
}
