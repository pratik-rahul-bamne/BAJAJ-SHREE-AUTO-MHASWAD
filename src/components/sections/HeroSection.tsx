"use client";

import { Zap } from "lucide-react";
import { IMAGE_BANK } from "@/data/defaults";
import { useStore } from "@/context/StoreContext";

export function HeroSection() {
  const { offer, t, openBookingModal, openLightboxByIndex } = useStore();

  return (
    <section
      id="home"
      className="bg-[#0D0D0D] text-white border-b border-white/10"
    >
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Zone: Editorial Serif Title + Dealership Highlight + Dual CTAs */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-3">
              <span className="w-8 h-px bg-[#C6922B]" />
              <span className="eyebrow text-[#C6922B]">{t.heroEyebrow}</span>
            </div>

            <div>
              <h1 className="font-serif-display text-4xl sm:text-6xl xl:text-7xl font-bold tracking-tight leading-[1.06] text-white">
                Chetak 3502
              </h1>
              <p className="mt-3 text-base sm:text-lg text-neutral-300 font-light">
                {t.heroSubtitle}
              </p>
            </div>

            <div className="pt-3 border-t border-white/15">
              <div className="eyebrow text-[#C6922B]">
                {offer.badge}
              </div>
              <div
                id="heroOfferPrice"
                className="mt-1 font-serif-display text-2xl sm:text-3xl font-bold text-white"
              >
                {offer.amount}
              </div>
              <div className="text-xs text-neutral-400 mt-1.5">
                3.5 kWh Li-ion &bull; 3 Yr / 50,000 km Standard Warranty &bull;
                Mhaswad
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openBookingModal("Bajaj Chetak 3502")}
                className="btn-crimson px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] cursor-pointer"
              >
                <span>{t.btnBookNow}</span>
              </button>
              <a
                href="#offers"
                className="px-6 py-3.5 bg-[#073B91] hover:bg-[#0A4CB8] border border-white/20 text-white text-xs font-bold uppercase tracking-[0.18em] transition-colors"
              >
                Explore Offers
              </a>
              <button
                type="button"
                onClick={() => openLightboxByIndex(0)}
                className="px-5 py-3.5 border border-white/30 bg-[#1A1A1D] hover:border-[#C6922B] hover:text-[#C6922B] text-white text-xs font-bold uppercase tracking-[0.18em] transition-colors cursor-pointer"
              >
                View in 360&deg;
              </button>
            </div>
          </div>

          {/* Right Zone: Dark Studio Photograph + Highlight Badge */}
          <div className="lg:col-span-7 relative">
            <div className="relative rounded-sm overflow-hidden bg-[#141414] border border-white/10">
              <img
                src={IMAGE_BANK.bankHeroGold}
                alt="Bajaj Chetak Electric Studio Showcase"
                className="hero-drift w-full h-64 sm:h-96 lg:h-[430px] object-contain bg-black"
              />
              <div className="absolute bottom-4 right-4 bg-[#0D0D0D]/90 backdrop-blur border border-[#C6922B]/50 px-4 py-2.5 flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-[#C6922B]" />
                <div className="text-left">
                  <div className="text-xs font-bold text-white leading-tight">
                    153 km* IDC Range
                  </div>
                  <div className="text-[10px] text-neutral-400 tracking-wider uppercase">
                    All-Metal IP67 Body
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
