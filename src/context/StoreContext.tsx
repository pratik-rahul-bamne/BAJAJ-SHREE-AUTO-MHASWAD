"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_CONTACT,
  DEFAULT_MODELS,
  DEFAULT_OFFER,
  OFFER_CARDS,
} from "@/data/defaults";
import { TRANSLATIONS, type Lang } from "@/data/translations";
import type {
  DealershipContact,
  LiveOffer,
  OfferCardItem,
  VehicleModel,
} from "@/types/dealership";

interface StoreContextValue {
  models: VehicleModel[];
  allModels: VehicleModel[];
  offer: LiveOffer;
  offerCards: OfferCardItem[];
  allOfferCards: OfferCardItem[];
  contact: DealershipContact;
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
  detailVehicleId: string | null;
  openVehicleDetail: (vehicleId: string) => void;
  closeVehicleDetail: () => void;
  adminOpen: boolean;
  isAdminLoggedIn: boolean;
  openAdminModal: () => void;
  closeAdminModal: () => void;
  setModels: (models: VehicleModel[]) => void;
  setAllModels: (models: VehicleModel[]) => void;
  setOffer: (offer: LiveOffer) => void;
  setOfferCards: (cards: OfferCardItem[]) => void;
  setAllOfferCards: (cards: OfferCardItem[]) => void;
  setContact: (contact: DealershipContact) => void;
  setIsAdminLoggedIn: (loggedIn: boolean) => void;
  refreshStore: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [models, setModels] = useState<VehicleModel[]>(DEFAULT_MODELS);
  const [allModels, setAllModels] = useState<VehicleModel[]>(DEFAULT_MODELS);
  const [offer, setOffer] = useState<LiveOffer>(DEFAULT_OFFER);
  const [offerCards, setOfferCards] = useState<OfferCardItem[]>(OFFER_CARDS);
  const [allOfferCards, setAllOfferCards] =
    useState<OfferCardItem[]>(OFFER_CARDS);
  const [contact, setContact] = useState<DealershipContact>(DEFAULT_CONTACT);
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("shree_auto_lang");
      if (saved === "mr" || saved === "en") {
        setLang(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);
  const [compareIds, setCompareIds] = useState<[string, string, string]>([
    "chetak-3502",
    "chetak-3503",
    "pulsar-n150",
  ]);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingDefaultModel, setBookingDefaultModel] =
    useState("Bajaj Chetak 3502");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [detailVehicleId, setDetailVehicleId] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  async function refreshStore() {
    try {
      const [mRes, oRes, cRes, sRes] = await Promise.all([
        fetch("/api/models", { cache: "no-store" }),
        fetch("/api/offers", { cache: "no-store" }),
        fetch("/api/contact", { cache: "no-store" }),
        fetch("/api/admin/session", { cache: "no-store" }),
      ]);
      if (mRes.ok) {
        const mJson = await mRes.json();
        if (Array.isArray(mJson.models)) {
          setModels(mJson.models);
          setAllModels(
            Array.isArray(mJson.allModels) ? mJson.allModels : mJson.models
          );
        }
      }
      if (oRes.ok) {
        const oJson = await oRes.json();
        if (oJson.offer) setOffer(oJson.offer);
        if (Array.isArray(oJson.offerCards)) {
          setOfferCards(oJson.offerCards);
          setAllOfferCards(
            Array.isArray(oJson.allOfferCards)
              ? oJson.allOfferCards
              : oJson.offerCards
          );
        }
      }
      if (cRes.ok) {
        const cJson = await cRes.json();
        if (cJson.contact) setContact(cJson.contact);
      }
      if (sRes.ok) {
        const sJson = await sRes.json();
        setIsAdminLoggedIn(Boolean(sJson.authenticated));
      }
    } catch {
      // Fallback smoothly to initial defaults if offline
    }
  }

  // Hydrate live backend state on mount
  useEffect(() => {
    let active = true;
    async function init() {
      if (!active) return;
      await refreshStore();
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  function toggleLang() {
    setLang((prev) => {
      const next = prev === "en" ? "mr" : "en";
      try {
        window.localStorage.setItem("shree_auto_lang", next);
        document.documentElement.lang = next;
      } catch {
        // Ignore storage errors
      }
      return next;
    });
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

  function openVehicleDetail(vehicleId: string) {
    setDetailVehicleId(vehicleId);
  }

  function closeVehicleDetail() {
    setDetailVehicleId(null);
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
        allModels,
        offer,
        offerCards,
        allOfferCards,
        contact,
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
        detailVehicleId,
        openVehicleDetail,
        closeVehicleDetail,
        adminOpen,
        isAdminLoggedIn,
        openAdminModal,
        closeAdminModal,
        setModels,
        setAllModels,
        setOffer,
        setOfferCards,
        setAllOfferCards,
        setContact,
        setIsAdminLoggedIn,
        refreshStore,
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
