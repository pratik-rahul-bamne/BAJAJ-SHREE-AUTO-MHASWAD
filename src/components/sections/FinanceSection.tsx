"use client";

import { BadgeCheck, FileCheck2, Landmark, MessageCircle, PhoneCall } from "lucide-react";
import { DEALERSHIP, buildWhatsAppUrl } from "@/data/dealership";
import { useStore } from "@/context/StoreContext";

const FINANCE_SERVICES = [
  {
    icon: Landmark,
    title: "Dedicated Finance Partner Desk",
    desc: "Get personal assistance at our Mhaswad showroom with verified finance executive Swapnil Mane (Shriram Finance).",
  },
  {
    icon: FileCheck2,
    title: "Documentation Guidance",
    desc: "Clear checklist walkthrough from our team so you know exact required documents before submitting an application.",
  },
  {
    icon: BadgeCheck,
    title: "Chetak & Motorcycle Coverage",
    desc: "Finance enquiry support available across Chetak Electric 3502/3503 and the Bajaj Pulsar & commuter lineup.",
  },
];

export function FinanceSection() {
  const { openBookingModal } = useStore();

  const financeWhatsappUrl = buildWhatsAppUrl(
    "Hello Bajaj Shree Auto, Mhaswad! I would like to know about available two-wheeler finance options and assistance at the showroom."
  );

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
              <span className="eyebrow text-[#C6922B]">
                04 &middot; Finance Assistance
              </span>
            </div>

            <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-white leading-tight">
              MAKE YOUR DREAM RIDE{" "}
              <span className="text-[#C6922B]">AFFORDABLE</span>
            </h2>

            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-xl">
              Explore available finance options and get assistance from our
              dealership team.
            </p>

            <div className="bg-[#1A1A1D] border border-[#073B91]/60 p-5 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFD600]">
                Showroom Finance Desk ({DEALERSHIP.financePartner.company})
              </div>
              <div className="text-sm text-neutral-200">
                Finance Coordinator:{" "}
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
              <p className="text-xs text-neutral-400">
                All finance terms, eligibility, down payment details, and plans
                are confirmed in person by our authorized showroom finance
                desk.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => openBookingModal("Finance & Booking Enquiry")}
                className="bg-[#073B91] hover:bg-[#0A4CB8] text-white border border-white/20 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
              >
                Enquire for Finance
              </button>
              <a
                href={`tel:+91${DEALERSHIP.financePartner.phone}`}
                className="inline-flex items-center justify-center gap-2 bg-[#C6922B] hover:bg-[#FFD600] text-[#0D0D0D] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Call Finance Desk</span>
              </a>
              <a
                href={financeWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-white/25 hover:border-[#C6922B] text-white px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#C6922B]" />
                <span>WhatsApp Assistance</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 gap-4">
            {FINANCE_SERVICES.map((service) => {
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
