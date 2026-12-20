"use client";

import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import {
  getFallbackVehicleImage,
  getVehiclePrimaryImage,
} from "@/lib/vehicleMedia";
import type { BikeCategory, VehicleModel } from "@/types/dealership";

const CATEGORIES: Array<"All" | BikeCategory> = [
  "All",
  "Electric",
  "Sports",
  "Street",
  "Commuter",
];

const COMPARE_ROWS: Array<[string, (m: VehicleModel) => string]> = [
  ["Price", (m) => m.price || "Confirm at Showroom"],
  ["Offer / Tag", (m) => m.offer],
  ["Availability", (m) => m.status],
  ["Category", (m) => m.category],
  ["Battery / Engine", (m) => m.engine],
  ["Range / Type", (m) => m.range],
  ["Speed / Class", (m) => m.speed || "—"],
  ["Brakes", (m) => m.brakes || "—"],
  ["Storage / Console", (m) => m.storage || "—"],
  ["Warranty", (m) => m.warranty || "Bajaj Standard"],
];

export function ModelsCatalogSection() {
  const {
    models,
    t,
    compareIds,
    setCompareSlot,
    addToCompare,
    clearComparison,
    openBookingModal,
    openVehicleDetail,
  } = useStore();
  const [activeCat, setActiveCat] = useState<"All" | BikeCategory>("All");

  const catLabels: Record<"All" | BikeCategory, string> = {
    All: t.catAll,
    Electric: t.catElectric,
    Sports: t.catSports,
    Street: t.catStreet,
    Commuter: t.catCommuter,
  };

  const publishedModels = models.filter((m) => m.published !== false);

  const filtered =
    activeCat === "All"
      ? publishedModels
      : publishedModels.filter((m) => m.category === activeCat);

  const comparedCols = compareIds.map(
    (id) => publishedModels.find((m) => m.id === id) || null
  );

  return (
    <section
      id="models"
      className="py-16 sm:py-20 bg-[#F7F3EC] border-b border-black/10"
    >
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-8 h-px bg-[#C6922B]" />
              <span className="eyebrow text-[#C6922B]">
                {t.catalogEyebrow}
              </span>
            </div>
            <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#141414]">
              {t.catalogHeading}
            </h2>
          </div>

          <div className="inline-flex flex-wrap gap-1.5 bg-[#EFE9DF] p-1 border border-black/10 self-start">
            {CATEGORIES.map((cat) => {
              const isSelected = activeCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  data-cat={cat}
                  onClick={() => setActiveCat(cat)}
                  className={
                    isSelected
                      ? "cat-filter-btn px-3.5 py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] bg-[#0D0D0D] text-[#C6922B] transition-colors cursor-pointer"
                      : "cat-filter-btn px-3.5 py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-700 hover:text-black transition-colors cursor-pointer"
                  }
                >
                  {catLabels[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Model Catalog Grid */}
        <div
          id="modelsCatalogGrid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
        >
          {filtered.length === 0 ? (
            <div className="col-span-full py-10 text-center text-sm text-neutral-500 border border-black/10 bg-white">
              {t.catalogEmpty}
            </div>
          ) : (
            filtered.map((m) => (
              <article
                key={m.id}
                className="bg-white border border-black/10 flex flex-col editorial-card"
              >
                <div className="relative bg-[#EFE9DF] p-3 flex items-center justify-center border-b border-black/10">
                  <button
                    type="button"
                    onClick={() => openVehicleDetail(m.id)}
                    aria-label={`View gallery for ${m.name}`}
                    className="w-full cursor-pointer group"
                  >
                    <img
                      src={getVehiclePrimaryImage(m)}
                      onError={(e) => {
                        const fallback = getFallbackVehicleImage(m);
                        if (e.currentTarget.src !== fallback) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                      alt={m.name}
                      className="w-full h-56 object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => openVehicleDetail(m.id)}
                    className="absolute top-3 left-3 bg-[#0D0D0D] hover:bg-[#073B91] text-white text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 transition-colors cursor-pointer"
                  >
                    {m.photos && m.photos.length > 0
                      ? `Gallery (${m.photos.length})`
                      : t.btn360View}
                  </button>
                  <span
                    className={`absolute top-3 right-3 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 ${
                      m.status === "Unavailable"
                        ? "bg-neutral-700"
                        : "bg-[#C81D25]"
                    }`}
                  >
                    {m.status}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] font-bold text-[#9A6B13]">
                    <span>{m.category}</span>
                    <span className="text-neutral-600">
                      {m.warranty || "Bajaj"}
                    </span>
                  </div>
                  <h3 className="mt-1 font-serif-display text-2xl font-bold text-[#141414]">
                    {m.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-neutral-600 leading-relaxed">
                    {m.desc || ""}
                  </p>

                  <div className="mt-4 grid grid-cols-3 gap-2 border-y border-black/10 py-3 text-[11px]">
                    <div>
                      <div className="text-neutral-600 uppercase text-[9px] tracking-wider font-semibold">
                        {t.specLabel}
                      </div>
                      <div className="font-bold text-[#141414] truncate">
                        {m.engine}
                      </div>
                    </div>
                    <div>
                      <div className="text-neutral-600 uppercase text-[9px] tracking-wider font-semibold">
                        {t.rangeLabel}
                      </div>
                      <div className="font-bold text-[#141414] truncate">
                        {m.range}
                      </div>
                    </div>
                    <div>
                      <div className="text-neutral-600 uppercase text-[9px] tracking-wider font-semibold">
                        {t.brakesLabel}
                      </div>
                      <div className="font-bold text-[#141414] truncate">
                        {m.brakes || "Ask"}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <div>
                      {m.price && (
                        <div className="text-xs font-bold text-[#141414]">
                          {m.price}
                        </div>
                      )}
                      <div className="font-serif-display text-lg font-bold text-[#C81D25]">
                        {m.offer}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCompare(m.id)}
                      className="text-[10px] font-bold uppercase tracking-wider text-neutral-600 hover:text-[#C81D25] cursor-pointer shrink-0"
                    >
                      {t.btnCompareAdd}
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => openVehicleDetail(m.id)}
                      className="py-3 border border-[#0D0D0D] text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-white text-[11px] font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                    >
                      {t.btnViewDetails}
                    </button>
                    <button
                      type="button"
                      onClick={() => openBookingModal(m.name)}
                      className="py-3 bg-[#0D0D0D] hover:bg-[#C81D25] text-white text-[11px] font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                    >
                      {t.btnEnquireNow}
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Side-by-Side Comparison Matrix */}
        <div
          id="comparisonSection"
          className="mt-16 pt-12 border-t border-black/15"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <div className="eyebrow text-[#C6922B]">{t.compareEyebrow}</div>
              <h3 className="font-serif-display text-2xl sm:text-4xl font-bold text-[#141414] mt-1">
                {t.compareHeading}
              </h3>
            </div>
            <button
              type="button"
              onClick={clearComparison}
              className="eyebrow text-[#C81D25] hover:underline cursor-pointer"
            >
              {t.compareClear}
            </button>
          </div>

          <div className="bg-white border border-black/10 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#0D0D0D] text-white">
                  <th className="p-4 eyebrow text-[#C6922B] w-1/4">
                    {t.compareSpecCol}
                  </th>
                  {([0, 1, 2] as const).map((slot) => (
                    <th key={slot} className="p-3 w-1/4">
                      <select
                        aria-label={`Compare model ${slot + 1}`}
                        value={
                          models.some((m) => m.id === compareIds[slot])
                            ? compareIds[slot]
                            : ""
                        }
                        onChange={(e) => setCompareSlot(slot, e.target.value)}
                        className="w-full bg-[#1A1A1D] border border-white/20 text-white text-xs font-semibold px-3 py-2 focus:outline-none focus:border-[#C6922B]"
                      >
                        <option value="">{t.compareSelect}</option>
                        {publishedModels.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 text-[#161616]">
                {COMPARE_ROWS.map(([label, fn]) => (
                  <tr key={label} className="hover:bg-[#F7F3EC]/60">
                    <td className="p-4 eyebrow text-neutral-500">{label}</td>
                    {comparedCols.map((m, idx) => (
                      <td
                        key={idx}
                        className="p-4 text-xs sm:text-sm font-semibold"
                      >
                        {m ? (
                          fn(m)
                        ) : (
                          <span className="text-neutral-400">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
