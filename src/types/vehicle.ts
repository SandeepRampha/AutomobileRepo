export type ListingMode = "SALE" | "RENTAL" | "HYBRID";

export type VehicleEra = "1950s" | "1960s" | "1970s";

export interface ProvenanceEntry {
  year: string;
  location: string;
  title: string;
  detail: string;
}

export interface TechnicalSpec {
  label: string;
  value: string;
}

export interface UnavailableDateRange {
  start: string; // YYYY-MM-DD
  end: string;   // YYYY-MM-DD
  reason: string;
}

export interface Vehicle {
  id: string;
  slug: string;
  lotNumber: string;
  year: number;
  era: VehicleEra;
  make: string;
  model: string;
  variant: string;
  fullName: string;
  listingMode: ListingMode;
  exteriorColor: string;
  exteriorSwatch: string;
  interiorColor: string;
  chassisNumber: string;
  engineNumber: string;
  mileage: string;
  transmission: string;
  drivetrain: string;
  engine: string;
  displacement: string;
  horsepower: string;
  topSpeed: string;
  zeroToSixty: string;
  matchingNumbers: boolean;
  location: string;
  image: string;
  imageAlt: string;
  headline: string;
  editorialSummary: string;
  curatorNote: string;
  highlights: string[];
  technicalSpecs: TechnicalSpec[];
  provenance: ProvenanceEntry[];
  salePrice?: number;
  salePriceDisplay?: string;
  rentalDailyRate?: number;
  securityDeposit?: number;
  chauffeurDailyRate?: number;
  minRentalDays?: number;
  includedMilesPerDay?: number;
  unavailableRanges?: UnavailableDateRange[];
}

export interface ViewingPass {
  id: string;
  type: "VIEWING";
  referenceCode: string;
  vehicleSlug: string;
  vehicleName: string;
  vehicleImage: string;
  chassisNumber: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  preferredDate: string;
  viewingType: "In-Person Salon" | "Private Video Inspection";
  requestDossier: boolean;
  notes: string;
  createdAt: string;
}

export interface RentalBooking {
  id: string;
  type: "RENTAL";
  referenceCode: string;
  vehicleSlug: string;
  vehicleName: string;
  vehicleImage: string;
  chassisNumber: string;
  clientName: string;
  clientEmail: string;
  startDate: string;
  endDate: string;
  days: number;
  includeChauffeur: boolean;
  pickupLocation: string;
  dailyRate: number;
  chauffeurTotal: number;
  rentalSubtotal: number;
  insuranceFee: number;
  securityDeposit: number;
  totalDue: number;
  createdAt: string;
}

export type GarageRecord = ViewingPass | RentalBooking;
