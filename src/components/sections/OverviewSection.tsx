"use client";

import { useStore } from "@/context/StoreContext";

export function OverviewSection() {
  const { t } = useStore();

  return (
    <section className="py-16 sm:py-20 bg-[#F7F3EC] border-b border-black/10">
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-px bg-[#C6922B]" />
            <span className="eyebrow text-[#C6922B]">{t.overviewEyebrow}</span>
          </div>
          <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#141414] leading-tight">
            {t.overviewHeading}
          </h2>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
            {t.overviewDesc}
          </p>
        </div>

        <div className="lg:col-span-7 grid grid-cols-2 gap-4 sm:gap-5">
          <div className="bg-white border border-black/10 p-6 sm:p-7 editorial-card">
            <div className="eyebrow text-neutral-500">{t.statRangeLabel}</div>
            <div className="mt-2 font-serif-display text-2xl sm:text-4xl font-bold text-[#141414] tabular-nums">
              153 km*
            </div>
            <div className="text-xs text-neutral-500 mt-1">{t.statRangeSub}</div>
          </div>

          <div className="bg-white border border-black/10 p-6 sm:p-7 editorial-card">
            <div className="eyebrow text-neutral-500">{t.statSpeedLabel}</div>
            <div className="mt-2 font-serif-display text-2xl sm:text-4xl font-bold text-[#141414] tabular-nums">
              80 km/h
            </div>
            <div className="text-xs text-neutral-500 mt-1">{t.statSpeedSub}</div>
          </div>

          <div className="bg-white border border-black/10 p-6 sm:p-7 editorial-card">
            <div className="eyebrow text-neutral-500">{t.statBatteryLabel}</div>
            <div className="mt-2 font-serif-display text-2xl sm:text-4xl font-bold text-[#141414] tabular-nums">
              3.5 kWh
            </div>
            <div className="text-xs text-neutral-500 mt-1">
              {t.statBatterySub}
            </div>
          </div>

          <div className="bg-white border border-black/10 p-6 sm:p-7 editorial-card">
            <div className="eyebrow text-neutral-500">{t.statBootLabel}</div>
            <div className="mt-2 font-serif-display text-2xl sm:text-4xl font-bold text-[#141414] tabular-nums">
              35 Litres
            </div>
            <div className="text-xs text-neutral-500 mt-1">{t.statBootSub}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
