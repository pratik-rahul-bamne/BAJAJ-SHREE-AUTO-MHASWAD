import { ArrowRight, Sparkles } from "lucide-react";

export function OfferHighlightBanner() {
  return (
    <section
      aria-label="Exclusive Showroom Offers Highlight"
      className="bg-gradient-to-r from-[#061326] via-[#073B91] to-[#061326] text-white border-b border-[#C6922B]/40"
    >
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[#FFD600] text-[11px] font-bold uppercase tracking-[0.22em]">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Bajaj Shree Auto &bull; Mhaswad</span>
            </div>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              EXCLUSIVE OFFERS AT SHREE AUTO
            </h2>
            <p className="text-sm text-blue-100">
              Explore the latest offers on Bajaj two-wheelers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="#offers"
              className="inline-flex items-center gap-2 bg-[#C6922B] hover:bg-[#FFD600] text-[#0D0D0D] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] transition-colors"
            >
              <span>View All Offers</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#finance"
              className="inline-flex items-center gap-2 border border-white/30 bg-white/10 hover:bg-white/20 text-white px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] transition-colors"
            >
              Finance Assistance
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
