"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  BookmarkCheck,
  CalendarDays,
  CheckCircle2,
  FileText,
  KeyRound,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { RentalBooking, Vehicle, ViewingPass } from "@/types/vehicle";
import {
  addDaysISO,
  calculateDaysBetween,
  findDateConflict,
  formatCurrency,
  formatShortDate,
  generateReferenceCode,
  getTodayISO,
} from "@/lib/format";
import { useGarage } from "./GarageProvider";
import { WireWheel } from "./WireWheelLoader";

interface ConversionWidgetProps {
  vehicle: Vehicle;
  initialMode?: "sale" | "rental";
  initialStart?: string;
  initialEnd?: string;
}

const emptySubscribe = () => () => {};

export function ConversionWidget({
  vehicle,
  initialMode,
  initialStart,
  initialEnd,
}: ConversionWidgetProps) {
  const {
    addViewingPass,
    addRentalBooking,
    getVehicleBookings,
    profile,
    hydrated,
    openDrawer,
  } = useGarage();
  const today = useSyncExternalStore(emptySubscribe, getTodayISO, () => "");

  const defaultTab: "sale" | "rental" =
    vehicle.listingMode === "SALE"
      ? "sale"
      : vehicle.listingMode === "RENTAL"
      ? "rental"
      : initialMode === "rental"
      ? "rental"
      : "sale";

  const [activeTab, setActiveTab] = useState<"sale" | "rental">(defaultTab);

  // ---- SALE / VIEWING STATE (falls back cleanly to saved local profile) ----
  const [viewerNameInput, setViewerNameInput] = useState<string | null>(null);
  const [viewerEmailInput, setViewerEmailInput] = useState<string | null>(null);
  const [viewerPhoneInput, setViewerPhoneInput] = useState<string | null>(null);
  const viewerName = viewerNameInput ?? (hydrated ? profile.name : "");
  const viewerEmail = viewerEmailInput ?? (hydrated ? profile.email : "");
  const viewerPhone = viewerPhoneInput ?? (hydrated ? profile.phone : "");
  const [preferredDate, setPreferredDate] = useState("2026-12-28");
  const [viewingType, setViewingType] = useState<
    "In-Person Salon" | "Private Video Inspection"
  >("In-Person Salon");
  const [requestDossier, setRequestDossier] = useState(true);
  const [viewerNotes, setViewerNotes] = useState("");
  const [viewingError, setViewingError] = useState<string | null>(null);
  const [confirmedPass, setConfirmedPass] = useState<ViewingPass | null>(null);
  const [isSubmittingViewing, setIsSubmittingViewing] = useState(false);

  // ---- RENTAL STATE ----
  const [startDate, setStartDate] = useState(
    initialStart || "2027-01-03"
  );
  const [endDate, setEndDate] = useState(
    initialEnd && initialStart && initialEnd > initialStart
      ? initialEnd
      : "2027-01-06"
  );
  const [includeChauffeur, setIncludeChauffeur] = useState(false);
  const [pickupLocation, setPickupLocation] = useState(vehicle.location);
  const [renterNameInput, setRenterNameInput] = useState<string | null>(null);
  const [renterEmailInput, setRenterEmailInput] = useState<string | null>(null);
  const renterName = renterNameInput ?? (hydrated ? profile.name : "");
  const renterEmail = renterEmailInput ?? (hydrated ? profile.email : "");
  const [rentalError, setRentalError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<RentalBooking | null>(null);
  const [isSubmittingRental, setIsSubmittingRental] = useState(false);

  const existingUserBookings = getVehicleBookings(vehicle.slug);

  const combinedUnavailable = useMemo(
    () => [
      ...(vehicle.unavailableRanges ?? []),
      ...existingUserBookings.map((b) => ({
        start: b.startDate,
        end: b.endDate,
        reason: `Your confirmed reservation (${b.referenceCode})`,
      })),
    ],
    [vehicle.unavailableRanges, existingUserBookings]
  );

  const rentalDays = useMemo(
    () => calculateDaysBetween(startDate, endDate),
    [startDate, endDate]
  );

  const dateConflict = useMemo(
    () => findDateConflict(startDate, endDate, combinedUnavailable),
    [startDate, endDate, combinedUnavailable]
  );

  const pricing = useMemo(() => {
    const dailyRate = vehicle.rentalDailyRate ?? 0;
    const chauffeurRate = vehicle.chauffeurDailyRate ?? 0;
    const securityDeposit = vehicle.securityDeposit ?? 0;
    const days = Math.max(rentalDays, 0);
    const rentalSubtotal = dailyRate * days;
    const chauffeurTotal = includeChauffeur ? chauffeurRate * days : 0;
    const insuranceFee = Math.round(rentalSubtotal * 0.08);
    const totalDue =
      rentalSubtotal + chauffeurTotal + insuranceFee + securityDeposit;

    return {
      dailyRate,
      chauffeurRate,
      securityDeposit,
      days,
      rentalSubtotal,
      chauffeurTotal,
      insuranceFee,
      totalDue,
    };
  }, [vehicle, rentalDays, includeChauffeur]);

  const handleViewingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setViewingError(null);

    if (!viewerName.trim() || viewerName.trim().length < 2) {
      setViewingError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(viewerEmail.trim())) {
      setViewingError("Please enter a valid email address.");
      return;
    }
    if (!preferredDate) {
      setViewingError("Please pick a visit date.");
      return;
    }

    const pass: ViewingPass = {
      id: `view-${Date.now()}`,
      type: "VIEWING",
      referenceCode: generateReferenceCode("DLV"),
      vehicleSlug: vehicle.slug,
      vehicleName: vehicle.fullName,
      vehicleImage: vehicle.image,
      chassisNumber: vehicle.chassisNumber,
      clientName: viewerName.trim(),
      clientEmail: viewerEmail.trim(),
      clientPhone: viewerPhone.trim(),
      preferredDate,
      viewingType,
      requestDossier,
      notes: viewerNotes.trim(),
      createdAt: new Date().toISOString(),
    };

    setIsSubmittingViewing(true);
    window.setTimeout(() => {
      addViewingPass(pass);
      setConfirmedPass(pass);
      setIsSubmittingViewing(false);
    }, 550);
  };

  const handleRentalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRentalError(null);

    if (!startDate || !endDate || rentalDays < 1) {
      setRentalError("Please choose a valid date range (minimum 1 day).");
      return;
    }
    if (dateConflict) {
      setRentalError(
        `Already booked from ${formatShortDate(
          dateConflict.start
        )} to ${formatShortDate(dateConflict.end)}. Please pick other dates.`
      );
      return;
    }
    if (!renterName.trim() || renterName.trim().length < 2) {
      setRentalError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(renterEmail.trim())) {
      setRentalError("Please enter a valid email address.");
      return;
    }

    const booking: RentalBooking = {
      id: `rent-${Date.now()}`,
      type: "RENTAL",
      referenceCode: generateReferenceCode("DLR"),
      vehicleSlug: vehicle.slug,
      vehicleName: vehicle.fullName,
      vehicleImage: vehicle.image,
      chassisNumber: vehicle.chassisNumber,
      clientName: renterName.trim(),
      clientEmail: renterEmail.trim(),
      startDate,
      endDate,
      days: rentalDays,
      includeChauffeur,
      pickupLocation,
      dailyRate: pricing.dailyRate,
      chauffeurTotal: pricing.chauffeurTotal,
      rentalSubtotal: pricing.rentalSubtotal,
      insuranceFee: pricing.insuranceFee,
      securityDeposit: pricing.securityDeposit,
      totalDue: pricing.totalDue,
      createdAt: new Date().toISOString(),
    };

    setIsSubmittingRental(true);
    window.setTimeout(() => {
      addRentalBooking(booking);
      setConfirmedBooking(booking);
      setIsSubmittingRental(false);
    }, 550);
  };

  return (
    <div className="bg-surface border border-hair shadow-sm overflow-hidden">
      {/* Adaptive Header / Hybrid Tabs */}
      {vehicle.listingMode === "HYBRID" ? (
        <div className="grid grid-cols-2 border-b border-hair bg-soft/65">
          <button
            type="button"
            onClick={() => setActiveTab("sale")}
            className={`relative py-4 text-[11px] font-semibold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer brass-focus ${
              activeTab === "sale"
                ? "text-heading bg-surface"
                : "text-muted hover:text-heading"
            }`}
          >
            <KeyRound
              className={`w-3.5 h-3.5 ${
                activeTab === "sale" ? "text-gold" : "text-muted"
              }`}
            />
            Buy Car
            {activeTab === "sale" && (
              <motion.span
                layoutId="detail-widget-tab"
                className="absolute bottom-0 inset-x-0 h-[2px] bg-gold"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("rental")}
            className={`relative py-4 text-[11px] font-semibold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer brass-focus ${
              activeTab === "rental"
                ? "text-heading bg-surface"
                : "text-muted hover:text-heading"
            }`}
          >
            <CalendarDays
              className={`w-3.5 h-3.5 ${
                activeTab === "rental" ? "text-gold" : "text-muted"
              }`}
            />
            Rent Car
            {activeTab === "rental" && (
              <motion.span
                layoutId="detail-widget-tab"
                className="absolute bottom-0 inset-x-0 h-[2px] bg-gold"
              />
            )}
          </button>
        </div>
      ) : (
        <div className="px-6 py-4 bg-band text-band-ink flex items-center justify-between border-b border-gold/40">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-band-accent">
            {vehicle.listingMode === "SALE"
              ? "Buy This Car"
              : "Rent This Car"}
          </span>
          {vehicle.listingMode === "SALE" ? (
            <KeyRound className="w-4 h-4 text-gold" />
          ) : (
            <CalendarDays className="w-4 h-4 text-gold" />
          )}
        </div>
      )}

      <div className="p-6">
        <AnimatePresence mode="wait">
          {activeTab === "sale" ? (
            <motion.div
              key="sale-panel"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {/* Price Header */}
              <div className="pb-5 mb-5 border-b border-hair">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                  Asking Price
                </p>
                <p className="tabular-mono text-3xl font-semibold text-heading mt-1">
                  {vehicle.salePriceDisplay ?? "Price on Request"}
                </p>
                <p className="text-[12px] text-muted mt-1.5">
                  Book a showroom visit or video call to check the car and papers.
                </p>
              </div>

              {confirmedPass ? (
                <div className="space-y-4">
                  <div className="bg-band text-band-ink p-5 border border-gold/55 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-band-accent">
                          Visit Booked · Booking ID
                        </p>
                        <p className="tabular-mono text-xl font-semibold mt-1 text-band-ink">
                          {confirmedPass.referenceCode}
                        </p>
                      </div>
                      <CheckCircle2 className="w-6 h-6 text-band-accent shrink-0" />
                    </div>

                    <div className="border-t border-[var(--dl-band-border)] pt-3.5 space-y-1.5 text-[12px] text-band-ink/90">
                      <p>
                        <span className="text-gold">Name:</span>{" "}
                        {confirmedPass.clientName}
                      </p>
                      <p>
                        <span className="text-gold">Mode:</span>{" "}
                        {confirmedPass.viewingType}
                      </p>
                      <p>
                        <span className="text-gold">Date:</span>{" "}
                        {formatShortDate(confirmedPass.preferredDate)}
                      </p>
                      <p>
                        <span className="text-gold">Car No.:</span>{" "}
                        <span className="tabular-mono">
                          {confirmedPass.chassisNumber}
                        </span>
                      </p>
                      {confirmedPass.requestDossier && (
                        <p className="inline-flex items-center gap-1.5 text-band-accent pt-1">
                          <FileText className="w-3.5 h-3.5" />
                          Car history &amp; papers included
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="text-[12px] text-muted leading-relaxed">
                    Saved in your <strong className="text-heading">Garage</strong>. Just share booking ID{" "}
                    <span className="tabular-mono text-heading font-medium">
                      {confirmedPass.referenceCode}
                    </span>{" "}
                    when you visit.
                  </p>

                  <div className="grid grid-cols-1 gap-2.5">
                    <button
                      type="button"
                      onClick={() => openDrawer("passes")}
                      className="w-full py-3 bg-btn-primary text-btn-primary-ink text-[11px] font-semibold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 hover:bg-btn-primary-hover transition-colors cursor-pointer rounded-sm"
                    >
                      <BookmarkCheck className="w-4 h-4 text-gold" />
                      View My Bookings
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmedPass(null)}
                      className="w-full py-2.5 border border-hair text-muted hover:text-heading hover:border-gold text-[10.5px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer rounded-sm"
                    >
                      Book Another Visit
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleViewingSubmit} className="space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="viewer-name"
                      className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="viewer-name"
                      type="text"
                      required
                      placeholder="Rohan Sharma"
                      value={viewerName}
                      onChange={(e) => setViewerNameInput(e.target.value)}
                      className="w-full h-11 px-3 bg-canvas border border-hair text-[13px] text-ink focus:border-gold outline-none rounded-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="viewer-email"
                      className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="viewer-email"
                      type="email"
                      required
                      placeholder="rohan.sharma@gmail.com"
                      value={viewerEmail}
                      onChange={(e) => setViewerEmailInput(e.target.value)}
                      className="w-full h-11 px-3 bg-canvas border border-hair text-[13px] text-ink focus:border-gold outline-none rounded-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="viewer-phone"
                        className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted mb-1.5"
                      >
                        Mobile Number
                      </label>
                      <input
                        id="viewer-phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={viewerPhone}
                        onChange={(e) => setViewerPhoneInput(e.target.value)}
                        className="w-full h-11 px-3 bg-canvas border border-hair text-[13px] tabular-mono text-ink focus:border-gold outline-none rounded-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="viewer-date"
                        className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted mb-1.5"
                      >
                        Visit Date *
                      </label>
                      <input
                        id="viewer-date"
                        type="date"
                        required
                        min={today || undefined}
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full h-11 px-2.5 bg-canvas border border-hair text-[12.5px] tabular-mono text-ink focus:border-gold outline-none rounded-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="viewing-type"
                      className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted mb-1.5"
                    >
                      How would you like to see it?
                    </label>
                    <select
                      id="viewing-type"
                      value={viewingType}
                      onChange={(e) =>
                        setViewingType(
                          e.target.value as
                            | "In-Person Salon"
                            | "Private Video Inspection"
                        )
                      }
                      className="w-full h-11 px-3 bg-canvas border border-hair text-[13px] text-ink focus:border-gold outline-none rounded-sm"
                    >
                      <option value="In-Person Salon">
                        Visit Showroom ({vehicle.location})
                      </option>
                      <option value="Private Video Inspection">
                        WhatsApp / Video Call
                      </option>
                    </select>
                  </div>

                  <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={requestDossier}
                      onChange={(e) => setRequestDossier(e.target.checked)}
                      className="mt-0.5 accent-[#B58D38] w-4 h-4 rounded-sm"
                    />
                    <span className="text-[12px] text-muted leading-snug">
                      Send full car history, service records &amp; papers.
                    </span>
                  </label>

                  <div>
                    <label
                      htmlFor="viewer-notes"
                      className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted mb-1.5"
                    >
                      Any Message (Optional)
                    </label>
                    <textarea
                      id="viewer-notes"
                      rows={2}
                      placeholder="Ask about service history, exchange value, or timings..."
                      value={viewerNotes}
                      onChange={(e) => setViewerNotes(e.target.value)}
                      className="w-full px-3 py-2 bg-canvas border border-hair text-[13px] text-ink focus:border-gold outline-none rounded-sm resize-none"
                    />
                  </div>

                  {viewingError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 p-3 bg-[#FDF2F2] border border-[#E2B4B4] text-[12px] text-[#8E2424]"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{viewingError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmittingViewing}
                    className="w-full h-12 bg-btn-primary text-btn-primary-ink text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-btn-primary-hover disabled:opacity-80 disabled:cursor-wait inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer rounded-sm brass-focus"
                  >
                    {isSubmittingViewing ? (
                      <>
                        <WireWheel size={20} variant="dark" speed="fast" />
                        <span>Booking Your Visit…</span>
                      </>
                    ) : (
                      "Book Showroom Visit"
                    )}
                  </button>

                  <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
                    <ShieldCheck className="w-3.5 h-3.5 text-gold" />
                    Free visit · No online payment needed
                  </p>
                </form>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="rental-panel"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {/* Rate Header */}
              <div className="pb-5 mb-5 border-b border-hair flex items-end justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                    Rent Per Day
                  </p>
                  <p className="tabular-mono text-3xl font-semibold text-heading mt-1">
                    {formatCurrency(vehicle.rentalDailyRate ?? 0)}
                    <span className="text-[14px] font-normal text-muted">
                      {" "}
                      / day
                    </span>
                  </p>
                </div>
                <span className="tabular-mono text-[10.5px] text-gold bg-gold-soft border border-gold/40 px-2 py-1">
                  {vehicle.includedMilesPerDay ?? 150} km/day free
                </span>
              </div>

              {confirmedBooking ? (
                <div className="space-y-4">
                  <div className="bg-band text-band-ink p-5 border border-gold/55 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-band-accent">
                          Booking Confirmed · ID
                        </p>
                        <p className="tabular-mono text-xl font-semibold mt-1 text-band-ink">
                          {confirmedBooking.referenceCode}
                        </p>
                      </div>
                      <CheckCircle2 className="w-6 h-6 text-band-accent shrink-0" />
                    </div>

                    <div className="border-t border-[var(--dl-band-border)] pt-3.5 space-y-1.5 text-[12px] text-band-ink/90">
                      <p>
                        <span className="text-gold">Dates:</span>{" "}
                        {formatShortDate(confirmedBooking.startDate)} →{" "}
                        {formatShortDate(confirmedBooking.endDate)} (
                        {confirmedBooking.days}{" "}
                        {confirmedBooking.days === 1 ? "day" : "days"})
                      </p>
                      <p>
                        <span className="text-gold">Name:</span>{" "}
                        {confirmedBooking.clientName}
                      </p>
                      <p>
                        <span className="text-gold">Driver:</span>{" "}
                        {confirmedBooking.includeChauffeur
                          ? "With Driver"
                          : "Self-Drive"}
                      </p>
                      <p>
                        <span className="text-gold">Pick-Up:</span>{" "}
                        {confirmedBooking.pickupLocation}
                      </p>
                      <div className="pt-2 border-t border-[var(--dl-band-border)] flex items-center justify-between">
                        <span className="text-[11px] uppercase tracking-[0.14em] text-band-accent">
                          Total Payable
                        </span>
                        <span className="tabular-mono text-[15px] font-semibold">
                          {formatCurrency(confirmedBooking.totalDue)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-[12px] text-muted leading-relaxed">
                    Your dates are saved in <strong className="text-heading">Garage</strong> and blocked on this calendar.
                  </p>

                  <div className="grid grid-cols-1 gap-2.5">
                    <button
                      type="button"
                      onClick={() => openDrawer("passes")}
                      className="w-full py-3 bg-gold text-gold-ink text-[11px] font-semibold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 hover:bg-gold-hover transition-colors cursor-pointer rounded-sm"
                    >
                      <BookmarkCheck className="w-4 h-4" />
                      View My Bookings
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmedBooking(null)}
                      className="w-full py-2.5 border border-hair text-muted hover:text-heading hover:border-gold text-[10.5px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer rounded-sm"
                    >
                      Book More Dates
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRentalSubmit} className="space-y-4" noValidate>
                  {/* Date Range Picker */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="rent-start"
                        className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted mb-1.5"
                      >
                        Pick-Up Date
                      </label>
                      <input
                        id="rent-start"
                        type="date"
                        min={today || undefined}
                        value={startDate}
                        onChange={(e) => {
                          const val = e.target.value;
                          setStartDate(val);
                          if (val && endDate && val >= endDate) {
                            setEndDate(addDaysISO(val, 2));
                          }
                        }}
                        className="w-full h-11 px-2.5 bg-canvas border border-hair text-[12px] tabular-mono text-ink focus:border-gold outline-none rounded-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="rent-end"
                        className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted mb-1.5"
                      >
                        Return Date
                      </label>
                      <input
                        id="rent-end"
                        type="date"
                        min={startDate ? addDaysISO(startDate, 1) : today ? addDaysISO(today, 1) : undefined}
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full h-11 px-2.5 bg-canvas border border-hair text-[12px] tabular-mono text-ink focus:border-gold outline-none rounded-sm"
                      />
                    </div>
                  </div>

                  {/* Live Availability Indicator */}
                  {dateConflict ? (
                    <div className="p-3 bg-[#FDF2F2] border border-[#E2B4B4] text-[11.5px] text-[#8E2424] flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        Not available ({formatShortDate(dateConflict.start)} –{" "}
                        {formatShortDate(dateConflict.end)}):{" "}
                        {dateConflict.reason}.
                      </span>
                    </div>
                  ) : rentalDays >= 1 ? (
                    <div className="p-2.5 bg-gold-soft border border-gold/25 text-[11.5px] text-heading flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-gold shrink-0" />
                      <span>
                        Available for <strong>{rentalDays}</strong>{" "}
                        {rentalDays === 1 ? "day" : "days"} — ready to book.
                      </span>
                    </div>
                  ) : null}

                  {/* Existing Blackout Hint */}
                  {combinedUnavailable.length > 0 && (
                    <div className="text-[11px] text-muted space-y-1">
                      <p className="uppercase tracking-[0.14em] text-[9.5px] font-semibold">
                        Already Booked Dates
                      </p>
                      <ul className="space-y-0.5 tabular-mono text-[10.5px]">
                        {combinedUnavailable.slice(0, 3).map((r, i) => (
                          <li key={`${r.start}-${i}`}>
                            {formatShortDate(r.start)} – {formatShortDate(r.end)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Handover Location */}
                  <div>
                    <label
                      htmlFor="pickup-loc"
                      className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted mb-1.5"
                    >
                      Pick-Up Point
                    </label>
                    <select
                      id="pickup-loc"
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      className="w-full h-11 px-3 bg-canvas border border-hair text-[12.5px] text-ink focus:border-gold outline-none rounded-sm"
                    >
                      <option value={vehicle.location}>
                        Showroom Pick-Up ({vehicle.location})
                      </option>
                      <option value="Home / Hotel Delivery">
                        Home / Hotel Delivery
                      </option>
                      <option value="Airport Pick-Up & Drop">
                        Airport Pick-Up &amp; Drop
                      </option>
                    </select>
                  </div>

                  {/* Chauffeur Toggle */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={includeChauffeur}
                    onClick={() => setIncludeChauffeur((prev) => !prev)}
                    className={`w-full p-3.5 border rounded-sm flex items-center justify-between text-left transition-all cursor-pointer brass-focus ${
                      includeChauffeur
                        ? "border-gold bg-gold-soft"
                        : "border-hair bg-canvas hover:border-gold/55"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <UserCheck
                        className={`w-4 h-4 ${
                          includeChauffeur ? "text-gold" : "text-muted"
                        }`}
                      />
                      <div>
                        <p className="text-[12.5px] font-semibold text-heading">
                          Need a Driver?
                        </p>
                        <p className="tabular-mono text-[10.5px] text-muted">
                          +{formatCurrency(pricing.chauffeurRate)} / day
                        </p>
                      </div>
                    </div>
                    <span
                      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors flex items-center ${
                        includeChauffeur ? "bg-gold" : "bg-hair-strong"
                      }`}
                    >
                      <span
                        className={`w-4.5 h-4.5 rounded-full bg-white shadow transition-transform ${
                          includeChauffeur ? "translate-x-[18px]" : "translate-x-0"
                        }`}
                      />
                    </span>
                  </button>

                  {/* Client Details */}
                  <div className="grid grid-cols-1 gap-3 pt-1">
                    <div>
                      <label
                        htmlFor="renter-name"
                        className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted mb-1.5"
                      >
                        Your Full Name *
                      </label>
                      <input
                        id="renter-name"
                        type="text"
                        required
                        placeholder="Ananya Nair"
                        value={renterName}
                        onChange={(e) => setRenterNameInput(e.target.value)}
                        className="w-full h-10 px-3 bg-canvas border border-hair text-[13px] text-ink focus:border-gold outline-none rounded-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="renter-email"
                        className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="renter-email"
                        type="email"
                        required
                        placeholder="ananya.nair@gmail.com"
                        value={renterEmail}
                        onChange={(e) => setRenterEmailInput(e.target.value)}
                        className="w-full h-10 px-3 bg-canvas border border-hair text-[13px] text-ink focus:border-gold outline-none rounded-sm"
                      />
                    </div>
                  </div>

                  {/* Live Rate / Deposit Calculator */}
                  <div className="border-t border-b border-hair py-4 space-y-2 text-[12.5px]">
                    <div className="flex justify-between text-muted">
                      <span>
                        Car Rent ({formatCurrency(pricing.dailyRate)} × {pricing.days}{" "}
                        {pricing.days === 1 ? "day" : "days"})
                      </span>
                      <span className="tabular-mono text-ink">
                        {formatCurrency(pricing.rentalSubtotal)}
                      </span>
                    </div>
                    {includeChauffeur && (
                      <div className="flex justify-between text-muted">
                        <span>
                          Driver ({formatCurrency(pricing.chauffeurRate)} ×{" "}
                          {pricing.days})
                        </span>
                        <span className="tabular-mono text-ink">
                          {formatCurrency(pricing.chauffeurTotal)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-muted">
                      <span>Insurance &amp; Protection (8%)</span>
                      <span className="tabular-mono text-ink">
                        {formatCurrency(pricing.insuranceFee)}
                      </span>
                    </div>
                    <div className="flex justify-between text-muted">
                      <span>Refundable Security Deposit</span>
                      <span className="tabular-mono text-ink">
                        {formatCurrency(pricing.securityDeposit)}
                      </span>
                    </div>
                    <div className="pt-2.5 border-t border-hair flex justify-between items-baseline">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-heading">
                        Total Payable
                      </span>
                      <span className="tabular-mono text-lg font-semibold text-heading">
                        {formatCurrency(pricing.totalDue)}
                      </span>
                    </div>
                  </div>

                  {rentalError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 p-3 bg-[#FDF2F2] border border-[#E2B4B4] text-[12px] text-[#8E2424]"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{rentalError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={Boolean(dateConflict) || isSubmittingRental}
                    className="w-full h-12 bg-gold text-gold-ink text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-gold-hover disabled:opacity-65 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer rounded-sm brass-focus"
                  >
                    {isSubmittingRental ? (
                      <>
                        <WireWheel size={20} variant="light" speed="fast" />
                        <span>Confirming Booking…</span>
                      </>
                    ) : (
                      "Book This Car"
                    )}
                  </button>

                  <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
                    <ShieldCheck className="w-3.5 h-3.5 text-gold" />
                    No online payment needed · Saved on your device
                  </p>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
