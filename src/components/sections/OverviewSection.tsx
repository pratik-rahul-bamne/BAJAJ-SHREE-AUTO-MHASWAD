export function OverviewSection() {
  return (
    <section className="py-16 sm:py-20 bg-[#F7F3EC] border-b border-black/10">
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-px bg-[#C6922B]" />
            <span className="eyebrow text-[#C6922B]">The Electric Scooter</span>
          </div>
          <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#141414] leading-tight">
            Designed for the road ahead.
          </h2>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
            Experience solid all-metal craftsmanship, crisp 5&quot; TFT
            navigation, Eco &amp; Sport riding modes, Hill Hold Assist, and
            spacious 35-litre under-seat storage — backed by a 3-year / 50,000
            km standard warranty at Bajaj Shree Auto Mhaswad.
          </p>
        </div>

        <div className="lg:col-span-7 grid grid-cols-2 gap-4 sm:gap-5">
          <div className="bg-white border border-black/10 p-6 sm:p-7 editorial-card">
            <div className="eyebrow text-neutral-500">Range</div>
            <div className="mt-2 font-serif-display text-2xl sm:text-4xl font-bold text-[#141414] tabular-nums">
              153 km*
            </div>
            <div className="text-xs text-neutral-500 mt-1">
              IDC / ARAI Claimed
            </div>
          </div>

          <div className="bg-white border border-black/10 p-6 sm:p-7 editorial-card">
            <div className="eyebrow text-neutral-500">Top Speed</div>
            <div className="mt-2 font-serif-display text-2xl sm:text-4xl font-bold text-[#141414] tabular-nums">
              80 km/h
            </div>
            <div className="text-xs text-neutral-500 mt-1">
              4 kW BLDC &bull; 20 Nm
            </div>
          </div>

          <div className="bg-white border border-black/10 p-6 sm:p-7 editorial-card">
            <div className="eyebrow text-neutral-500">Battery</div>
            <div className="mt-2 font-serif-display text-2xl sm:text-4xl font-bold text-[#141414] tabular-nums">
              3.5 kWh
            </div>
            <div className="text-xs text-neutral-500 mt-1">
              0–80% in 3 hr 25 min
            </div>
          </div>

          <div className="bg-white border border-black/10 p-6 sm:p-7 editorial-card">
            <div className="eyebrow text-neutral-500">Boot Space</div>
            <div className="mt-2 font-serif-display text-2xl sm:text-4xl font-bold text-[#141414] tabular-nums">
              35 Litres
            </div>
            <div className="text-xs text-neutral-500 mt-1">
              Seat Height 775 mm
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
