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

function fmtINR(n: number) {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export function ShowcaseOffersSection() {
  const { offer, openBookingModal } = useStore();
  const [selectedShade, setSelectedShade] = useState<ShadeKey>("black");

  const [price, setPrice] = useState(125000);
  const [down, setDown] = useState(15999);
  const [months, setMonths] = useState(36);
  const [annualRate, setAnnualRate] = useState(10.5);

  const safeDown = down >= price ? Math.max(0, price - 5000) : down;
  const principal = Math.max(0, price - safeDown);
  const r = annualRate / 12 / 100;
  const emi =
    r > 0 && months > 0
      ? (principal * r * Math.pow(1 + r, months)) /
        (Math.pow(1 + r, months) - 1)
      : months > 0
        ? principal / months
        : 0;
  const totalInterest = Math.max(0, emi * months - principal);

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
      className="py-16 sm:py-20 bg-[#F7F3EC] border-b border-black/10"
    >
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Color Showcase */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-2">
            <span className="w-8 h-px bg-[#C6922B]" />
            <span className="eyebrow text-[#C6922B]">Chetak 3502 Shades</span>
          </div>
          <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#141414] mb-8">
            Choose your finish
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
                      ? "variant-thumb bg-white border-2 border-[#C81D25] p-3 flex items-center gap-3 text-left transition-all cursor-pointer"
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

        {/* 3-Column Dhamaka Offer / Variant Tier Cards */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <span className="w-8 h-px bg-[#C6922B]" />
            <span id="liveOfferBadge" className="eyebrow text-[#C81D25]">
              {offer.badge}
            </span>
          </div>
          <h2
            id="liveOfferHeadline"
            className="font-serif-display text-3xl sm:text-5xl font-bold text-[#141414]"
          >
            Just <span className="text-[#C81D25]">{offer.amount}</span> Down
            Payment
          </h2>
          <p
            id="liveOfferSubtext"
            className="mt-2 text-sm text-neutral-600 font-marathi"
          >
            {offer.subtext}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-black/10 p-6 sm:p-7 flex flex-col justify-between editorial-card">
            <div>
              <div className="eyebrow text-[#C81D25]">Popular</div>
              <h3 className="mt-1 font-serif-display text-2xl font-bold text-[#141414]">
                Chetak 3502
              </h3>
              <div className="mt-4 font-serif-display text-3xl font-bold text-[#141414] tabular-nums tier-dp">
                {offer.amount}
              </div>
              <div className="text-xs text-neutral-500">
                Down Payment &bull; Mhaswad Offer
              </div>
              <ul className="mt-5 space-y-2.5 text-xs text-neutral-700">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C81D25]" /> 153
                  km* IDC Range &bull; Front Disc CBS
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C81D25]" /> 5&quot;
                  TFT Display &amp; Turn-by-Turn Maps
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C81D25]" /> 3
                  Years / 50,000 km Standard Warranty
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => openBookingModal("Bajaj Chetak 3502")}
              className="mt-6 w-full py-3 bg-[#0D0D0D] hover:bg-[#C81D25] text-white text-[11px] font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
            >
              Enquire About This Variant
            </button>
          </div>

          <div className="bg-white border border-black/10 p-6 sm:p-7 flex flex-col justify-between editorial-card">
            <div>
              <div className="eyebrow text-[#C81D25]">Essential</div>
              <h3 className="mt-1 font-serif-display text-2xl font-bold text-[#141414]">
                Chetak 3503
              </h3>
              <div className="mt-4 font-serif-display text-3xl font-bold text-[#141414] tabular-nums tier-dp">
                {offer.amount}
              </div>
              <div className="text-xs text-neutral-500">
                Down Payment &bull; Mhaswad Offer
              </div>
              <ul className="mt-5 space-y-2.5 text-xs text-neutral-700">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C81D25]" /> 151
                  km* IDC Range &bull; Full Steel Body
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C81D25]" />{" "}
                  Bluetooth Call &amp; Music Alerts
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C81D25]" /> Hill
                  Hold Assist &amp; Reverse Mode
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => openBookingModal("Bajaj Chetak 3503")}
              className="mt-6 w-full py-3 bg-[#0D0D0D] hover:bg-[#C81D25] text-white text-[11px] font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
            >
              Enquire About This Variant
            </button>
          </div>

          <div className="bg-white border border-black/10 p-6 sm:p-7 flex flex-col justify-between editorial-card">
            <div>
              <div className="eyebrow text-[#C6922B]">Motorcycles</div>
              <h3 className="mt-1 font-serif-display text-2xl font-bold text-[#141414]">
                Bajaj Bikes Finance
              </h3>
              <div className="mt-4 font-serif-display text-3xl font-bold text-[#141414]">
                Easy Loan
              </div>
              <div className="text-xs text-neutral-500">
                Shriram Finance &bull; Minimal Docs
              </div>
              <ul className="mt-5 space-y-2.5 text-xs text-neutral-700">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C6922B]" />{" "}
                  Pulsar N150 &amp; Pulsar Series Ready
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C6922B]" />{" "}
                  Instant Loan Approval (झटपट कर्ज मंजुरी)
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C6922B]" />{" "}
                  Attractive Interest Rates (आकर्षक व्याजदर)
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => openBookingModal("Finance & Booking Enquiry")}
              className="mt-6 w-full py-3 bg-[#0D0D0D] hover:bg-[#C81D25] text-white text-[11px] font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
            >
              Apply for Finance
            </button>
          </div>
        </div>

        {/* Compact EMI Estimator */}
        <div className="mt-10 bg-white border border-black/10 p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-display text-2xl font-bold text-[#141414]">
                  EMI Estimator
                </h3>
                <span className="eyebrow text-[#C6922B]">
                  Shriram Finance &bull; 9767758200
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Vehicle Price</span>
                    <span id="priceVal">{fmtINR(price)}</span>
                  </div>
                  <input
                    id="priceSlider"
                    type="range"
                    min={95000}
                    max={155000}
                    step={1000}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Down Payment</span>
                    <span id="downVal" className="text-[#C81D25]">
                      {fmtINR(safeDown)}
                    </span>
                  </div>
                  <input
                    id="downSlider"
                    type="range"
                    min={15999}
                    max={80000}
                    step={1000}
                    value={safeDown}
                    onChange={(e) => setDown(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Tenure</span>
                    <span id="tenureVal">{months} Months</span>
                  </div>
                  <input
                    id="tenureSlider"
                    type="range"
                    min={12}
                    max={48}
                    step={6}
                    value={months}
                    onChange={(e) => setMonths(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Interest Rate</span>
                    <span id="rateVal">{annualRate.toFixed(1)}%</span>
                  </div>
                  <input
                    id="rateSlider"
                    type="range"
                    min={7.5}
                    max={16}
                    step={0.5}
                    value={annualRate}
                    onChange={(e) => setAnnualRate(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#0D0D0D] text-white p-5 text-center">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-neutral-400">
                  Loan
                </div>
                <div
                  id="loanOut"
                  className="text-base font-bold tabular-nums mt-1"
                >
                  {fmtINR(principal)}
                </div>
              </div>
              <div className="border-y sm:border-y-0 sm:border-x border-white/15 py-2.5 sm:py-0">
                <div className="text-[10px] uppercase tracking-widest text-[#C6922B] font-bold">
                  Monthly EMI
                </div>
                <div
                  id="emiOut"
                  className="text-xl font-bold text-white tabular-nums mt-1"
                >
                  {fmtINR(emi)}/mo
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-neutral-400">
                  Interest
                </div>
                <div
                  id="interestOut"
                  className="text-base font-bold tabular-nums mt-1"
                >
                  {fmtINR(totalInterest)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
