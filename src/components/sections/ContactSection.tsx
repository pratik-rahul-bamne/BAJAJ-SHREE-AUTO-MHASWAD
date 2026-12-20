"use client";

import { Clock, MapPin, MessageCircle } from "lucide-react";
import { IMAGE_BANK } from "@/data/defaults";
import { buildWhatsAppUrl } from "@/data/dealership";
import { useStore } from "@/context/StoreContext";

export function ContactSection() {
  const { contact, t } = useStore();
  const phoneDigits = contact.phoneDisplay.replace(/\D/g, "") || "7020991008";

  return (
    <section
      id="contact"
      className="bg-[#0D0D0D] text-white py-16 sm:py-20 border-t border-white/10"
    >
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-4 flex flex-col items-center text-center">
          <div className="p-2 border border-[#C6922B]/50 bg-[#141414] rounded-sm">
            <img
              src={IMAGE_BANK.bankCrest}
              alt="Bajaj Shree Auto Mhaswad official dealership logo featuring Bajaj emblem"
              width={256}
              height={256}
              className="w-56 sm:w-64 h-56 sm:h-64 object-contain"
            />
          </div>
          <p className="mt-4 text-xs text-neutral-400 max-w-xs">
            {t.contactSubtitle}
          </p>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-8 h-px bg-[#C6922B]" />
              <span className="eyebrow text-[#C6922B]">{t.contactEyebrow}</span>
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-white">
              Bajaj Shree Auto Mhaswad
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#1A1A1D] border border-white/10 p-5">
              <div className="eyebrow text-neutral-400">
                {t.contactOwnerLabel}
              </div>
              <div className="mt-1 font-serif-display text-xl font-bold text-white">
                Rupesh Mohite
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <a
                  href={`tel:${phoneDigits}`}
                  className="text-sm font-bold text-[#C6922B] hover:underline"
                >
                  {contact.phoneDisplay}
                </a>
                <a
                  href={buildWhatsAppUrl(undefined, contact.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16C8E5] hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="bg-[#1A1A1D] border border-white/10 p-5">
              <div className="eyebrow text-neutral-400">
                {t.contactEmailLabel}
              </div>
              <div className="mt-1 text-sm font-bold text-white break-all">
                {contact.email}
              </div>
              <a
                href={`mailto:${contact.email}`}
                className="mt-1 inline-block text-xs font-bold text-[#C6922B] hover:underline"
              >
                {t.contactSendEmail}
              </a>
            </div>

            <div className="bg-[#1A1A1D] border border-white/10 p-5">
              <div className="eyebrow text-neutral-400">
                {t.contactBookingLabel}
              </div>
              <div className="mt-1.5 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Ramchandra Kamble</span>
                  <a
                    href="tel:9529413231"
                    className="text-[#C6922B] font-bold"
                  >
                    9529413231
                  </a>
                </div>
                <div className="flex justify-between">
                  <span>Vishal Virkar</span>
                  <a
                    href="tel:8459589450"
                    className="text-[#C6922B] font-bold"
                  >
                    8459589450
                  </a>
                </div>
              </div>
            </div>

            <div className="bg-[#1A1A1D] border border-white/10 p-5">
              <div className="eyebrow text-neutral-400">
                {t.contactFinanceLabel}
              </div>
              <div className="mt-1 font-serif-display text-xl font-bold text-white">
                Swapnil Mane
              </div>
              <a
                href="tel:9767758200"
                className="mt-1 inline-block text-sm font-bold text-[#C6922B] hover:underline"
              >
                9767758200
              </a>
            </div>
          </div>

          <div className="bg-[#141414] border border-white/10 p-4 flex items-start gap-3">
            <Clock className="w-4 h-4 text-[#C6922B] shrink-0 mt-0.5" />
            <div>
              <div className="eyebrow text-white">{t.contactHoursLabel}</div>
              <p className="text-xs text-neutral-300 mt-1">
                {contact.openingHours}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#141414] border border-white/10 p-4 flex gap-3">
              <MapPin className="w-4 h-4 text-[#C6922B] shrink-0 mt-1" />
              <div>
                <div className="eyebrow text-white">{t.contactBranch1Title}</div>
                <p className="text-xs text-neutral-400 mt-1">
                  Satara Pandharpur Road, Near Indian Oil Petrol Pump, Mayni
                  Chowk, Mhaswad.
                </p>
              </div>
            </div>

            <div className="bg-[#141414] border border-white/10 p-4 flex gap-3">
              <MapPin className="w-4 h-4 text-[#C6922B] shrink-0 mt-1" />
              <div>
                <div className="eyebrow text-white">{t.contactBranch2Title}</div>
                <p className="text-xs text-neutral-400 mt-1">
                  S. No. 245/1, Pune-Satara Road, Mhaswad, Tal. Man, Dist.
                  Satara – 415509.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
