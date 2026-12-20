"use client";

import { CheckCircle2, Info, Tag } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function OffersSection() {
  const { offer, offerCards, t, openBookingModal } = useStore();
  const visibleOffers = offerCards.filter((card) => card.active !== false);

  return (
    <section
      id="offers"
      className="py-16 sm:py-20 bg-[#F7F3EC] border-b border-black/10"
    >
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-2">
              <span className="w-8 h-px bg-[#073B91]" />
              <span className="eyebrow text-[#073B91]">
                {t.offersEyebrow}
              </span>
            </div>
            <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#141414] leading-tight">
              {t.offersHeading}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-neutral-700 leading-relaxed font-marathi">
              {offer.subtext}
            </p>
          </div>

          <button
            type="button"
            onClick={() => openBookingModal("Bajaj Chetak 3502")}
            className="inline-flex items-center justify-center gap-2 bg-[#073B91] hover:bg-[#052B6B] text-white px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] transition-colors self-start lg:self-auto cursor-pointer"
          >
            <Tag className="w-4 h-4 text-[#FFD600]" />
            <span>{t.offersCta}</span>
          </button>
        </div>

        {/* Editable Dealership Offer Notice */}
        <div className="mb-8 bg-white border-l-4 border-[#073B91] border-y border-r border-black/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-[#073B91] shrink-0 mt-0.5" />
            <div>
              <div
                id="liveOfferBadge"
                className="text-xs font-bold uppercase tracking-wider text-[#073B91]"
              >
                {offer.badge}:{" "}
                <span className="text-[#141414]">{offer.amount}</span>
              </div>
              <p
                id="liveOfferSubtext"
                className="text-xs text-neutral-600 mt-1 leading-relaxed"
              >
                {t.offersNoticeHint}
              </p>
            </div>
          </div>
          <a
            href="#contact"
            className="text-xs font-bold uppercase tracking-wider text-[#C81D25] hover:underline shrink-0"
          >
            {t.offersContactLink}
          </a>
        </div>

        {/* Dedicated Offer Cards */}
        {visibleOffers.length === 0 ? (
          <div className="bg-white border border-black/10 p-8 text-center text-sm text-neutral-600">
            {t.offersEmpty}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {visibleOffers.map((card) => (
            <article
              key={card.id}
              className="bg-white border border-black/10 flex flex-col justify-between editorial-card overflow-hidden"
            >
              <div>
                <div className="relative bg-[#EFE9DF] p-4 border-b border-black/10 flex items-center justify-center">
                  <img
                    src={card.image}
                    alt={card.imageAlt}
                    className="w-full h-52 object-contain"
                  />
                  <span className="absolute top-3 left-3 bg-[#073B91] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1">
                    {card.badge}
                  </span>
                </div>

                <div className="p-6">
                  <h3 className="font-serif-display text-2xl font-bold text-[#141414]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-xs text-neutral-600 leading-relaxed">
                    {card.description}
                  </p>

                  <div className="mt-4 pt-4 border-t border-black/10">
                    <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#073B91] mb-2.5">
                      {t.offersBenefitsTitle}
                    </div>
                    <ul className="space-y-2 text-xs text-neutral-700">
                      {card.benefits.map((benefit) => (
                        <li key={benefit} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#073B91] shrink-0 mt-0.5" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="mt-4 text-[11px] font-medium text-[#8A5B08] bg-[#FFF8EB] border border-[#C6922B]/30 px-3 py-2">
                    {card.approvalNote}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6">
                <button
                  type="button"
                  onClick={() => openBookingModal(card.modelName)}
                  className="w-full py-3 bg-[#0D0D0D] hover:bg-[#073B91] text-white text-[11px] font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
                >
                  {t.offersCardCta}
                </button>
              </div>
            </article>
          ))}
          </div>
        )}
      </div>
    </section>
  );
}
