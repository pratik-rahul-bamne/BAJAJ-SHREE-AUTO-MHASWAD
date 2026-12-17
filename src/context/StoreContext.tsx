"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_MODELS, DEFAULT_OFFER } from "@/data/defaults";
import { TRANSLATIONS, type Lang } from "@/data/translations";
import type { LiveOffer, VehicleModel } from "@/types/dealership";

interface StoreContextValue {
  models: VehicleModel[];
  offer: LiveOffer;
  lang: Lang;
  t: (typeof TRANSLATIONS)["en"] | (typeof TRANSLATIONS)["mr"];
  toggleLang: () => void;
  compareIds: [string, string, string];
  setCompareSlot: (slot: 0 | 1 | 2, id: string) => void;
  addToCompare: (id: string) => void;
  clearComparison: () => void;
  bookingOpen: boolean;
  bookingDefaultModel: string;
  openBookingModal: (modelName?: string) => void;
  closeBookingModal: () => void;
  lightboxIndex: number | null;
  openLightboxByIndex: (idx: number) => void;
  closeLightbox: () => void;
  adminOpen: boolean;
  isAdminLoggedIn: boolean;
  openAdminModal: () => void;
  closeAdminModal: () => void;
  setModels: (models: VehicleModel[]) => void;
  setOffer: (offer: LiveOffer) => void;
  setIsAdminLoggedIn: (loggedIn: boolean) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [models, setModels] = useState<VehicleModel[]>(DEFAULT_MODELS);
  const [offer, setOffer] = useState<LiveOffer>(DEFAULT_OFFER);
  const [lang, setLang] = useState<Lang>("en");
  const [compareIds, setCompareIds] = useState<[string, string, string]>([
    "chetak-3502",
    "chetak-3503",
    "pulsar-n150",
  ]);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingDefaultModel, setBookingDefaultModel] =
    useState("Bajaj Chetak 3502");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  // Hydrate live backend state on mount
  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        const [mRes, oRes, sRes] = await Promise.all([
          fetch("/api/models"),
          fetch("/api/offers"),
          fetch("/api/admin/session"),
        ]);
        if (!active) return;
        if (mRes.ok) {
          const mJson = await mRes.json();
          if (Array.isArray(mJson.models)) setModels(mJson.models);
        }
        if (oRes.ok) {
          const oJson = await oRes.json();
          if (oJson.offer) setOffer(oJson.offer);
        }
        if (sRes.ok) {
          const sJson = await sRes.json();
          setIsAdminLoggedIn(Boolean(sJson.authenticated));
        }
      } catch {
        // Fallback smoothly to initial defaults if offline
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  function toggleLang() {
    setLang((prev) => (prev === "en" ? "mr" : "en"));
  }

  function setCompareSlot(slot: 0 | 1 | 2, id: string) {
    setCompareIds((prev) => {
      const next: [string, string, string] = [prev[0], prev[1], prev[2]];
      next[slot] = id;
      return next;
    });
  }

  function addToCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev;
      const next: [string, string, string] = [prev[0], prev[1], prev[2]];
      const emptyIdx = next.findIndex((x) => !x);
      if (emptyIdx >= 0) next[emptyIdx] = id;
      else next[2] = id;
      return next;
    });
    const el = document.getElementById("comparisonSection");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  function clearComparison() {
    setCompareIds(["", "", ""]);
  }

  function openBookingModal(modelName = "Bajaj Chetak 3502") {
    setBookingDefaultModel(modelName);
    setBookingOpen(true);
  }

  function closeBookingModal() {
    setBookingOpen(false);
  }

  function openLightboxByIndex(idx: number) {
    setLightboxIndex(idx);
  }

  function closeLightbox() {
    setLightboxIndex(null);
  }

  function openAdminModal() {
    setAdminOpen(true);
  }

  function closeAdminModal() {
    setAdminOpen(false);
  }

  return (
    <StoreContext.Provider
      value={{
        models,
        offer,
        lang,
        t: TRANSLATIONS[lang],
        toggleLang,
        compareIds,
        setCompareSlot,
        addToCompare,
        clearComparison,
        bookingOpen,
        bookingDefaultModel,
        openBookingModal,
        closeBookingModal,
        lightboxIndex,
        openLightboxByIndex,
        closeLightbox,
        adminOpen,
        isAdminLoggedIn,
        openAdminModal,
        closeAdminModal,
        setModels,
        setOffer,
        setIsAdminLoggedIn,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
