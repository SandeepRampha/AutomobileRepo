import type { ListingMode, UnavailableDateRange } from "@/types/vehicle";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function calculateDaysBetween(start: string, end: string): number {
  if (!start || !end) return 0;
  const s = new Date(`${start}T00:00:00`);
  const e = new Date(`${end}T00:00:00`);
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

export function addDaysISO(dateISO: string, days: number): string {
  const d = new Date(`${dateISO}T00:00:00`);
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayISO(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function findDateConflict(
  start: string,
  end: string,
  unavailableRanges: UnavailableDateRange[] = []
): UnavailableDateRange | null {
  if (!start || !end || start >= end) return null;
  for (const range of unavailableRanges) {
    // Overlap check: [start, end) intersects [range.start, range.end]
    if (start <= range.end && end >= range.start) {
      return range;
    }
  }
  return null;
}

export function generateReferenceCode(prefix: "DLV" | "DLR"): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${code}`;
}

export function getModeBadgeMeta(mode: ListingMode): {
  label: string;
  className: string;
} {
  switch (mode) {
    case "SALE":
      return {
        label: "FOR SALE",
        className: "pill-sale",
      };
    case "RENTAL":
      return {
        label: "FOR RENT",
        className: "pill-rental",
      };
    case "HYBRID":
      return {
        label: "BUY & RENT",
        className: "pill-hybrid",
      };
  }
}
