"use client";

import { useState } from "react";
import { IMAGE_BANK } from "@/data/defaults";
import { useStore } from "@/context/StoreContext";

type ShadeKey = "black" | "white" | "indigo" | "grey";

const SHADES: Array<{
  name: string;
  key: ShadeKey;
  dotClass: string;
}> = [
  {
    name: "Brooklyn Black",
    key: "black",
    dotClass: "bg-neutral-900 border border-black/20",
  },
  {
    name: "Cyber White",
    key: "white",
    dotClass: "bg-[#F8FAFC] border border-neutral-400",
  },
  {
    name: "Indigo Metallic",
    key: "indigo",
    dotClass: "bg-[#1E3A8A] border border-black/20",
  },
  {
    name: "Matte Coarse Grey",
    key: "grey",
    dotClass: "bg-[#64748B] border border-black/20",
  },
];

export function ShowcaseOffersSection() {
  const { t } = useStore();
  const [selectedShade, setSelectedShade] = useState<ShadeKey>("black");

  const previewImg =
    selectedShade === "white" ? IMAGE_BANK.bank3503 : IMAGE_BANK.bank3502;
  const tintStyle =
    selectedShade === "indigo"
      ? { backgroundColor: "#1E3A8A", opacity: 0.45 }
      : selectedShade === "grey"
        ? { backgroundColor: "#64748B", opacity: 0.35 }
        : { opacity: 0 };

  return (
    <section
      id="showcase"
      className="py-16 sm:py-20 bg-white border-b border-black/10"
    >
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-8 h-px bg-[#C6922B]" />
            <span className="eyebrow text-[#C6922B]">{t.showcaseEyebrow}</span>
          </div>
          <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#141414] mb-8">
            {t.showcaseHeading}
          </h2>

          <div className="bg-[#EFE9DF] border border-black/10 p-4 sm:p-8 flex items-center justify-center">
            <div className="relative max-w-3xl w-full flex items-center justify-center">
              <img
                id="variantPreviewImg"
                src={previewImg}
                alt="Selected Scooter Finish"
                className="w-full h-60 sm:h-96 object-contain transition-all duration-300"
              />
              <div
                id="variantTint"
                style={tintStyle}
                className="pointer-events-none absolute inset-0 mix-blend-color transition-opacity duration-300"
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {SHADES.map((shade) => {
              const active = selectedShade === shade.key;
              return (
                <button
                  key={shade.key}
                  type="button"
                  onClick={() => setSelectedShade(shade.key)}
                  className={
                    active
                      ? "variant-thumb bg-[#F7F3EC] border-2 border-[#073B91] p-3 flex items-center gap-3 text-left transition-all cursor-pointer"
                      : "variant-thumb bg-white border border-black/15 p-3 flex items-center gap-3 text-left hover:border-[#0D0D0D] transition-all cursor-pointer"
                  }
                >
                  <span
                    className={`w-8 h-8 rounded-full shrink-0 ${shade.dotClass}`}
                  />
                  <span className="text-xs font-bold text-[#141414]">
                    {shade.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
