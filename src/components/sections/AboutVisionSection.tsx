import { IMAGE_BANK } from "@/data/defaults";

export function AboutVisionSection() {
  return (
    <section id="about" className="bg-[#F7F3EC]">
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-3xl">
          <span className="inline-block bg-[#C81D25] text-white eyebrow px-3 py-1">
            Our Legacy
          </span>
          <h2 className="mt-4 font-serif-display text-3xl sm:text-5xl font-bold text-[#141414] leading-tight">
            The Legend Reimagined Electric
          </h2>
          <p className="mt-4 text-sm sm:text-base text-neutral-600 leading-relaxed">
            From India&apos;s most trusted two-wheeler name to Mhaswad&apos;s
            premier authorized dealership, Bajaj Shree Auto brings together
            timeless Chetak Electric scooters and the complete lineup of Bajaj
            motorcycles under one roof.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-black/15 pt-8">
          <div>
            <div className="font-serif-display text-3xl sm:text-4xl font-bold text-[#C81D25] tabular-nums">
              153 KM*
            </div>
            <div className="eyebrow text-neutral-600 mt-1.5">
              Peak True Range (IDC)
            </div>
          </div>
          <div>
            <div className="font-serif-display text-3xl sm:text-4xl font-bold text-[#C81D25] tabular-nums">
              3 YR / 50K
            </div>
            <div className="eyebrow text-neutral-600 mt-1.5">
              Standard Warranty
            </div>
          </div>
          <div>
            <div className="font-serif-display text-3xl sm:text-4xl font-bold text-[#073B91] tabular-nums">
              2 BRANCHES
            </div>
            <div className="eyebrow text-neutral-600 mt-1.5">
              Mayni Chowk &amp; Pune-Satara Rd
            </div>
          </div>
        </div>
      </div>

      {/* Dark Vision & Mission Band */}
      <div className="bg-[#0D0D0D] text-white py-16 sm:py-20 border-y border-white/10">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-3">
            <span className="w-8 h-px bg-[#C6922B]" />
            <span className="eyebrow text-[#C6922B]">What Drives Us</span>
          </div>
          <h2 className="font-serif-display text-3xl sm:text-5xl font-bold text-white mb-10">
            Vision &amp; mission
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-[#1A1A1D] border border-white/10 overflow-hidden">
              <img
                src={IMAGE_BANK.bankCockpit}
                alt="Smart TFT Cockpit Experience"
                className="w-full h-60 sm:h-72 object-cover"
              />
              <div className="p-6">
                <div className="eyebrow text-[#C6922B]">Connected Mobility</div>
                <h3 className="mt-1 font-serif-display text-2xl font-bold text-white">
                  Smart Cockpit &amp; Safety
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-neutral-400 leading-relaxed">
                  5&quot; TFT display with turn-by-turn navigation, Bluetooth
                  call/message alerts, music controls, anti-theft alerts, and
                  Hill Hold Assist.
                </p>
              </div>
            </div>

            <div className="bg-[#1A1A1D] border border-white/10 overflow-hidden">
              <div className="relative w-full h-60 sm:h-72 bg-black overflow-hidden">
                <img
                  src={IMAGE_BANK.bankHeroGold}
                  alt="Assembled Scooter"
                  className="auto-assembled absolute inset-0 w-full h-full object-contain"
                />
                <img
                  src={IMAGE_BANK.bankExploded}
                  alt="Exploded Engineering View"
                  className="auto-exploded absolute inset-0 w-full h-full object-contain"
                />
                <div className="auto-pins absolute inset-0 pointer-events-none">
                  <span
                    style={{ top: "40%", left: "53%" }}
                    className="pin-pulse absolute w-5 h-5 rounded-full bg-[#C81D25] text-white text-[10px] font-bold flex items-center justify-center border border-white"
                  >
                    1
                  </span>
                  <span
                    style={{ top: "76%", left: "47%" }}
                    className="pin-pulse absolute w-5 h-5 rounded-full bg-[#C81D25] text-white text-[10px] font-bold flex items-center justify-center border border-white"
                  >
                    2
                  </span>
                  <span
                    style={{ top: "70%", left: "60%" }}
                    className="pin-pulse absolute w-5 h-5 rounded-full bg-[#C81D25] text-white text-[10px] font-bold flex items-center justify-center border border-white"
                  >
                    3
                  </span>
                </div>
              </div>
              <div className="p-6">
                <div className="eyebrow text-[#C6922B]">
                  Auto-Animated Engineering View
                </div>
                <h3 className="mt-1 font-serif-display text-2xl font-bold text-white">
                  Solid All-Metal Architecture
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-neutral-400 leading-relaxed">
                  Continuously reveals the IP67 steel unibody frame (1), 3.5 kWh
                  fixed Lithium-ion battery pack (2), and 4 kW BLDC motor (3).
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
