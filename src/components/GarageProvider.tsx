"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type {
  GarageRecord,
  ListingMode,
  RentalBooking,
  ViewingPass,
} from "@/types/vehicle";

export type DrivelineTheme = "light" | "dark";

export const STORAGE_KEYS = {
  favorites: "driveline:favorites:v1",
  records: "driveline:records:v1",
  recent: "driveline:recent:v1",
  profile: "driveline:profile:v1",
  filters: "driveline:filters:v1",
  compare: "driveline:compare:v1",
  theme: "driveline:theme:v1",
} as const;

export interface SavedClientProfile {
  name: string;
  email: string;
  phone: string;
}

export interface SavedFilterState {
  heroIntent: "acquire" | "rental";
  selectedEra: string;
  selectedMake: string;
  modeFilter: "ALL" | ListingMode;
  sortBy: "lot" | "year-asc" | "year-desc" | "price-desc";
  rentalStart: string;
  rentalEnd: string;
  dateFilterActive: boolean;
}

export const DEFAULT_FILTERS: SavedFilterState = {
  heroIntent: "acquire",
  selectedEra: "ALL",
  selectedMake: "ALL",
  modeFilter: "ALL",
  sortBy: "lot",
  rentalStart: "2026-12-30",
  rentalEnd: "2027-01-02",
  dateFilterActive: false,
};

const EMPTY_PROFILE: SavedClientProfile = {
  name: "",
  email: "",
  phone: "",
};

interface GarageSnapshot {
  favorites: string[];
  records: GarageRecord[];
  recent: string[];
  compare: string[];
  theme: DrivelineTheme;
  profile: SavedClientProfile;
  filters: SavedFilterState;
  storageBytes: number;
  hydrated: boolean;
}

const EMPTY_SERVER_SNAPSHOT: GarageSnapshot = {
  favorites: [],
  records: [],
  recent: [],
  compare: [],
  theme: "dark",
  profile: EMPTY_PROFILE,
  filters: DEFAULT_FILTERS,
  storageBytes: 0,
  hydrated: false,
};

let clientSnapshotCache: GarageSnapshot | null = null;
const listeners = new Set<() => void>();

function measureDrivelineStorageBytes(): number {
  let bytes = 0;
  try {
    for (const key of Object.values(STORAGE_KEYS)) {
      const value = window.localStorage.getItem(key);
      if (value !== null) {
        bytes += (key.length + value.length) * 2; // UTF-16 byte estimate
      }
    }
  } catch {
    return 0;
  }
  return bytes;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or restricted-mode errors
  }
}

function readStorage(): GarageSnapshot {
  const rawFavs = readJson<unknown>(STORAGE_KEYS.favorites, []);
  const favorites = Array.isArray(rawFavs)
    ? rawFavs.filter((item): item is string => typeof item === "string")
    : [];

  const rawRecords = readJson<unknown>(STORAGE_KEYS.records, []);
  const records = Array.isArray(rawRecords)
    ? (rawRecords as GarageRecord[])
    : [];

  const rawRecent = readJson<unknown>(STORAGE_KEYS.recent, []);
  const recent = Array.isArray(rawRecent)
    ? rawRecent.filter((item): item is string => typeof item === "string").slice(0, 6)
    : [];

  const rawCompare = readJson<unknown>(STORAGE_KEYS.compare, []);
  const compare = Array.isArray(rawCompare)
    ? rawCompare.filter((item): item is string => typeof item === "string").slice(0, 2)
    : [];

  const rawTheme = readJson<unknown>(STORAGE_KEYS.theme, "dark");
  const theme: DrivelineTheme = rawTheme === "light" ? "light" : "dark";

  const rawProfile = readJson<Partial<SavedClientProfile>>(STORAGE_KEYS.profile, {});
  const profile: SavedClientProfile = {
    name: typeof rawProfile?.name === "string" ? rawProfile.name : "",
    email: typeof rawProfile?.email === "string" ? rawProfile.email : "",
    phone: typeof rawProfile?.phone === "string" ? rawProfile.phone : "",
  };

  const rawFilters = readJson<Partial<SavedFilterState>>(STORAGE_KEYS.filters, {});
  const filters: SavedFilterState = {
    heroIntent: rawFilters?.heroIntent === "rental" ? "rental" : "acquire",
    selectedEra:
      typeof rawFilters?.selectedEra === "string" ? rawFilters.selectedEra : "ALL",
    selectedMake:
      typeof rawFilters?.selectedMake === "string" ? rawFilters.selectedMake : "ALL",
    modeFilter:
      rawFilters?.modeFilter === "SALE" ||
      rawFilters?.modeFilter === "RENTAL" ||
      rawFilters?.modeFilter === "HYBRID"
        ? rawFilters.modeFilter
        : "ALL",
    sortBy:
      rawFilters?.sortBy === "year-asc" ||
      rawFilters?.sortBy === "year-desc" ||
      rawFilters?.sortBy === "price-desc"
        ? rawFilters.sortBy
        : "lot",
    rentalStart:
      typeof rawFilters?.rentalStart === "string" && rawFilters.rentalStart
        ? rawFilters.rentalStart
        : DEFAULT_FILTERS.rentalStart,
    rentalEnd:
      typeof rawFilters?.rentalEnd === "string" && rawFilters.rentalEnd
        ? rawFilters.rentalEnd
        : DEFAULT_FILTERS.rentalEnd,
    dateFilterActive: Boolean(rawFilters?.dateFilterActive),
  };

  return {
    favorites,
    records,
    recent,
    compare,
    theme,
    profile,
    filters,
    storageBytes: measureDrivelineStorageBytes(),
    hydrated: true,
  };
}

function getClientSnapshot(): GarageSnapshot {
  if (clientSnapshotCache === null) {
    clientSnapshotCache = readStorage();
  }
  return clientSnapshotCache;
}

function getServerSnapshot(): GarageSnapshot {
  return EMPTY_SERVER_SNAPSHOT;
}

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    const keys: string[] = Object.values(STORAGE_KEYS);
    if (event.key === null || keys.includes(event.key)) {
      clientSnapshotCache = readStorage();
      emitChange();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function persistPatch(
  updater: (
    curr: GarageSnapshot
  ) => Partial<
    Pick<
      GarageSnapshot,
      "favorites" | "records" | "recent" | "compare" | "theme" | "profile" | "filters"
    >
  > | null
) {
  const curr = getClientSnapshot();
  const patch = updater(curr);
  if (!patch) return;

  if (patch.favorites !== undefined) writeJson(STORAGE_KEYS.favorites, patch.favorites);
  if (patch.records !== undefined) writeJson(STORAGE_KEYS.records, patch.records);
  if (patch.recent !== undefined) writeJson(STORAGE_KEYS.recent, patch.recent);
  if (patch.compare !== undefined) writeJson(STORAGE_KEYS.compare, patch.compare);
  if (patch.theme !== undefined) writeJson(STORAGE_KEYS.theme, patch.theme);
  if (patch.profile !== undefined) writeJson(STORAGE_KEYS.profile, patch.profile);
  if (patch.filters !== undefined) writeJson(STORAGE_KEYS.filters, patch.filters);

  clientSnapshotCache = {
    favorites: patch.favorites ?? curr.favorites,
    records: patch.records ?? curr.records,
    recent: patch.recent ?? curr.recent,
    compare: patch.compare ?? curr.compare,
    theme: patch.theme ?? curr.theme,
    profile: patch.profile ?? curr.profile,
    filters: patch.filters ?? curr.filters,
    storageBytes: measureDrivelineStorageBytes(),
    hydrated: true,
  };
  emitChange();
}

export interface DrivelineBackupPayload {
  app: "Driveline Heritage Motors";
  schemaVersion: 1;
  exportedAt: string;
  data: {
    favorites: string[];
    records: GarageRecord[];
    recent: string[];
    compare: string[];
    profile: SavedClientProfile;
    filters: SavedFilterState;
  };
}

interface GarageContextValue {
  favorites: string[];
  records: GarageRecord[];
  recent: string[];
  compare: string[];
  theme: DrivelineTheme;
  setTheme: (theme: DrivelineTheme) => void;
  toggleTheme: () => void;
  profile: SavedClientProfile;
  filters: SavedFilterState;
  storageBytes: number;
  hydrated: boolean;
  isDrawerOpen: boolean;
  drawerTab: "shortlist" | "passes";
  isCompareOpen: boolean;
  openCompare: () => void;
  closeCompare: () => void;
  toggleCompare: (slug: string) => void;
  isCompared: (slug: string) => boolean;
  clearCompare: () => void;
  openDrawer: (tab?: "shortlist" | "passes") => void;
  closeDrawer: () => void;
  setDrawerTab: (tab: "shortlist" | "passes") => void;
  toggleFavorite: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
  addViewingPass: (pass: ViewingPass) => void;
  addRentalBooking: (booking: RentalBooking) => void;
  removeRecord: (id: string) => void;
  getVehicleBookings: (slug: string) => RentalBooking[];
  recordRecentlyViewed: (slug: string) => void;
  saveProfile: (partial: Partial<SavedClientProfile>) => void;
  updateFilters: (partial: Partial<SavedFilterState>) => void;
  resetStoredFilters: () => void;
  exportLocalBackup: () => DrivelineBackupPayload;
  clearAllLocalData: () => void;
}

const GarageContext = createContext<GarageContextValue | null>(null);

export function GarageProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"shortlist" | "passes">("shortlist");
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = snapshot.theme;
  }, [snapshot.theme]);

  const setTheme = useCallback((theme: DrivelineTheme) => {
    persistPatch(() => ({ theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    persistPatch((curr) => ({
      theme: curr.theme === "light" ? "dark" : "light",
    }));
  }, []);

  const toggleCompare = useCallback((slug: string) => {
    persistPatch((curr) => {
      if (curr.compare.includes(slug)) {
        return { compare: curr.compare.filter((item) => item !== slug) };
      }
      // Keep max 2 vehicles: replace oldest slot smoothly when adding a 3rd
      const next = curr.compare.length >= 2 ? [curr.compare[1], slug] : [...curr.compare, slug];
      return { compare: next };
    });
  }, []);

  const isCompared = useCallback(
    (slug: string) => snapshot.compare.includes(slug),
    [snapshot.compare]
  );

  const clearCompare = useCallback(() => {
    persistPatch(() => ({ compare: [] }));
    setIsCompareOpen(false);
  }, []);

  const openCompare = useCallback(() => setIsCompareOpen(true), []);
  const closeCompare = useCallback(() => setIsCompareOpen(false), []);

  const toggleFavorite = useCallback((slug: string) => {
    persistPatch((curr) => ({
      favorites: curr.favorites.includes(slug)
        ? curr.favorites.filter((item) => item !== slug)
        : [...curr.favorites, slug],
    }));
  }, []);

  const isFavorite = useCallback(
    (slug: string) => snapshot.favorites.includes(slug),
    [snapshot.favorites]
  );

  const addViewingPass = useCallback((pass: ViewingPass) => {
    persistPatch((curr) => ({
      records: [pass, ...curr.records],
      profile: {
        name: pass.clientName || curr.profile.name,
        email: pass.clientEmail || curr.profile.email,
        phone: pass.clientPhone || curr.profile.phone,
      },
    }));
  }, []);

  const addRentalBooking = useCallback((booking: RentalBooking) => {
    persistPatch((curr) => ({
      records: [booking, ...curr.records],
      profile: {
        name: booking.clientName || curr.profile.name,
        email: booking.clientEmail || curr.profile.email,
        phone: curr.profile.phone,
      },
    }));
  }, []);

  const removeRecord = useCallback((id: string) => {
    persistPatch((curr) => ({
      records: curr.records.filter((rec) => rec.id !== id),
    }));
  }, []);

  const getVehicleBookings = useCallback(
    (slug: string) =>
      snapshot.records.filter(
        (rec): rec is RentalBooking =>
          rec.type === "RENTAL" && rec.vehicleSlug === slug
      ),
    [snapshot.records]
  );

  const recordRecentlyViewed = useCallback((slug: string) => {
    persistPatch((curr) => {
      if (curr.recent[0] === slug) return null;
      return {
        recent: [slug, ...curr.recent.filter((item) => item !== slug)].slice(0, 6),
      };
    });
  }, []);

  const saveProfile = useCallback((partial: Partial<SavedClientProfile>) => {
    persistPatch((curr) => ({
      profile: { ...curr.profile, ...partial },
    }));
  }, []);

  const updateFilters = useCallback((partial: Partial<SavedFilterState>) => {
    persistPatch((curr) => ({
      filters: { ...curr.filters, ...partial },
    }));
  }, []);

  const resetStoredFilters = useCallback(() => {
    persistPatch(() => ({
      filters: DEFAULT_FILTERS,
    }));
  }, []);

  const exportLocalBackup = useCallback((): DrivelineBackupPayload => {
    const curr = getClientSnapshot();
    return {
      app: "Driveline Heritage Motors",
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: {
        favorites: curr.favorites,
        records: curr.records,
        recent: curr.recent,
        compare: curr.compare,
        profile: curr.profile,
        filters: curr.filters,
      },
    };
  }, []);

  const clearAllLocalData = useCallback(() => {
    try {
      for (const key of Object.values(STORAGE_KEYS)) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore restricted environments
    }
    clientSnapshotCache = {
      favorites: [],
      records: [],
      recent: [],
      compare: [],
      theme: "dark",
      profile: EMPTY_PROFILE,
      filters: DEFAULT_FILTERS,
      storageBytes: 0,
      hydrated: true,
    };
    setIsCompareOpen(false);
    emitChange();
  }, []);

  const openDrawer = useCallback((tab: "shortlist" | "passes" = "shortlist") => {
    setDrawerTab(tab);
    setIsDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const value = useMemo<GarageContextValue>(
    () => ({
      favorites: snapshot.favorites,
      records: snapshot.records,
      recent: snapshot.recent,
      compare: snapshot.compare,
      theme: snapshot.theme,
      setTheme,
      toggleTheme,
      profile: snapshot.profile,
      filters: snapshot.filters,
      storageBytes: snapshot.storageBytes,
      hydrated: snapshot.hydrated,
      isDrawerOpen,
      drawerTab,
      isCompareOpen,
      openCompare,
      closeCompare,
      toggleCompare,
      isCompared,
      clearCompare,
      openDrawer,
      closeDrawer,
      setDrawerTab,
      toggleFavorite,
      isFavorite,
      addViewingPass,
      addRentalBooking,
      removeRecord,
      getVehicleBookings,
      recordRecentlyViewed,
      saveProfile,
      updateFilters,
      resetStoredFilters,
      exportLocalBackup,
      clearAllLocalData,
    }),
    [
      snapshot,
      isDrawerOpen,
      drawerTab,
      isCompareOpen,
      setTheme,
      toggleTheme,
      openCompare,
      closeCompare,
      toggleCompare,
      isCompared,
      clearCompare,
      openDrawer,
      closeDrawer,
      toggleFavorite,
      isFavorite,
      addViewingPass,
      addRentalBooking,
      removeRecord,
      getVehicleBookings,
      recordRecentlyViewed,
      saveProfile,
      updateFilters,
      resetStoredFilters,
      exportLocalBackup,
      clearAllLocalData,
    ]
  );

  return (
    <GarageContext.Provider value={value}>{children}</GarageContext.Provider>
  );
}

export function useGarage(): GarageContextValue {
  const ctx = useContext(GarageContext);
  if (!ctx) {
    throw new Error("useGarage must be used within a GarageProvider");
  }
  return ctx;
}
