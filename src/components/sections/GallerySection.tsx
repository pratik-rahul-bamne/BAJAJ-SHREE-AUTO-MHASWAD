"use client";

import { useState } from "react";
import { GALLERY_ITEMS, IMAGE_BANK } from "@/data/defaults";
import { useStore } from "@/context/StoreContext";

const GAL_FILTERS = [
  { id: "ALL", label: "All Gallery" },
  { id: "ELECTRIC", label: "Electric" },
  { id: "MOTORCYCLES", label: "Motorcycles" },
  { id: "STUDIO", label: "Studio" },
  { id: "COCKPIT", label: "Cockpit" },
] as const;

export function GallerySection() {
  const { t, openLightboxByIndex } = useStore();
  const [activeCat, setActiveCat] = useState<string>("ALL");

  const galFilterLabels: Record<string, string> = {
    ALL: t.galAll,
    ELECTRIC: t.galElectric,
    MOTORCYCLES: t.galMotorcycles,
    STUDIO: t.galStudio,
    COCKPIT: t.galCockpit,
  };

  const items =
    activeCat === "ALL"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((g) => g.cat === activeCat);

  return (
    <section id="gallery" className="bg-[#F7F3EC]">
      <div className="bg-[#141414] border-b border-white/10">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center gap-2">
          {GAL_FILTERS.map((filter) => {
            const active = activeCat === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveCat(filter.id)}
                className={
                  active
                    ? "gal-filter px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] bg-[#C6922B] text-black cursor-pointer"
                    : "gal-filter px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-300 hover:text-white border border-white/15 cursor-pointer"
                }
              >
                {galFilterLabels[filter.id] || filter.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="w-8 h-px bg-[#C6922B]" />
            <span className="eyebrow text-[#C6922B]">
              {t.galEyebrow}
            </span>
          </div>
          <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#141414]">
            {t.galHeading}
          </h2>
        </div>

        <div
          id="galleryGrid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {items.map((g) => {
            const idx = GALLERY_ITEMS.indexOf(g);
            return (
              <button
                key={g.title}
                type="button"
                onClick={() => openLightboxByIndex(idx)}
                className="bg-[#0D0D0D] border-2 border-[#0D0D0D] text-left overflow-hidden group editorial-card cursor-pointer"
              >
                <div className="bg-[#141414] overflow-hidden">
                  <img
                    src={IMAGE_BANK[g.bank]}
                    alt={g.title}
                    className="w-full h-48 object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-[#C6922B] font-bold">
                    {g.series}
                  </div>
                  <div className="font-serif-display text-lg font-bold text-white mt-0.5">
                    {g.title}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
