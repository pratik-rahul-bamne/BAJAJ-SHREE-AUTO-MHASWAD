"use client";

import {
  BadgeCheck,
  FileCheck2,
  Landmark,
  MessageCircle,
  PhoneCall,
} from "lucide-react";
import { DEALERSHIP, buildWhatsAppUrl } from "@/data/dealership";
import { useStore } from "@/context/StoreContext";

export function FinanceSection() {
  const { contact, t, openBookingModal } = useStore();

  const financeWhatsappUrl = buildWhatsAppUrl(
    "Hello Bajaj Shree Auto, Mhaswad! I would like to know about available two-wheeler finance options and assistance at the showroom.",
    contact.whatsappNumber
  );

  const financeServices = [
    {
      icon: Landmark,
      title: t.financeService1Title,
      desc: t.financeService1Desc,
    },
    {
      icon: FileCheck2,
      title: t.financeService2Title,
      desc: t.financeService2Desc,
    },
    {
      icon: BadgeCheck,
      title: t.financeService3Title,
      desc: t.financeService3Desc,
    },
  ];

  return (
    <section
      id="finance"
      className="py-16 sm:py-20 bg-[#0D0D0D] text-white border-b border-white/10"
    >
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-3">
              <span className="w-8 h-px bg-[#C6922B]" />
              <span className="eyebrow text-[#C6922B]">{t.financeEyebrow}</span>
            </div>

            <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-white leading-tight">
              {t.financeHeadingPart1}{" "}
              <span className="text-[#C6922B]">{t.financeHeadingPart2}</span>
            </h2>

            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-xl">
              {t.financeSubtitle}
            </p>

            <div className="bg-[#1A1A1D] border border-[#073B91]/60 p-5 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFD600]">
                Showroom Finance Desk ({DEALERSHIP.financePartner.company})
              </div>
              <div className="text-sm text-neutral-200">
                {t.financeCoordinatorLabel}:{" "}
                <strong className="text-white">
                  {DEALERSHIP.financePartner.name}
                </strong>{" "}
                &bull;{" "}
                <a
                  href={`tel:+91${DEALERSHIP.financePartner.phone}`}
                  className="text-[#C6922B] font-bold hover:underline"
                >
                  {DEALERSHIP.financePartner.phone}
                </a>
              </div>
              <p className="text-xs text-neutral-400">{t.financeNote}</p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => openBookingModal("Finance & Booking Enquiry")}
                className="bg-[#073B91] hover:bg-[#0A4CB8] text-white border border-white/20 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
              >
                {t.financeEnquireBtn}
              </button>
              <a
                href={`tel:+91${DEALERSHIP.financePartner.phone}`}
                className="inline-flex items-center justify-center gap-2 bg-[#C6922B] hover:bg-[#FFD600] text-[#0D0D0D] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{t.financeCallBtn}</span>
              </a>
              <a
                href={financeWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-white/25 hover:border-[#C6922B] text-white px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#C6922B]" />
                <span>{t.financeWaBtn}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 gap-4">
            {financeServices.map((service) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.title}
                  className="bg-[#141417] border border-white/10 hover:border-[#073B91] p-6 flex items-start gap-4 transition-colors"
                >
                  <div className="w-11 h-11 bg-[#073B91] text-white flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#FFD600]" />
                  </div>
                  <div>
                    <h3 className="font-serif-display text-xl font-bold text-white">
                      {service.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-neutral-300 leading-relaxed">
                      {service.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
