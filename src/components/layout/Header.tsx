"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function Header() {
  const {
    offer,
    lang,
    t,
    toggleLang,
    isAdminLoggedIn,
    openAdminModal,
    openBookingModal,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobileMenu = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0D0D0D] text-white border-b border-[#073B91]/40 shadow-md">
      {offer.bannerVisible && (
        <div
          id="liveOfferBanner"
          className="bg-[#073B91] text-white text-[10px] sm:text-xs font-bold tracking-[0.12em] uppercase py-1.5 px-3 text-center leading-snug border-b border-[#C6922B]/50"
        >
          <a href="#offers" className="hover:text-[#FFD600] transition-colors">
            <span id="bannerText">{offer.bannerText}</span>
          </a>
        </div>
      )}

      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-3">
        <a
          href="#home"
          className="flex items-center gap-2 sm:gap-3 min-w-0 shrink"
        >
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-black border border-[#C6922B]/60 p-0.5 flex items-center justify-center shrink-0 overflow-hidden shadow">
            <img
              src="/assets/images/shree-auto-logo.webp"
              alt="Bajaj Shree Auto Mhaswad official dealership logo with Bajaj emblem"
              width={56}
              height={56}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="font-serif-display text-xs sm:text-base font-bold tracking-wide text-white truncate">
              Bajaj Shree Auto
            </div>
            <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] sm:tracking-[0.24em] text-[#C6922B] font-semibold truncate">
              {t.brandSubtitle}
            </div>
          </div>
        </a>

        <div className="flex items-center gap-2 sm:gap-3 lg:gap-5 shrink-0">
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-6 text-neutral-200"
          >
            <a href="#home" className="nav-item active hover:text-white">
              {t.navHome}
            </a>
            <a href="#about" className="nav-item hover:text-white">
              {t.navAbout}
            </a>
            <a href="#models" className="nav-item hover:text-white">
              {t.navVehicles}
            </a>
            <a href="#finance" className="nav-item hover:text-[#C6922B]">
              {t.navFinance}
            </a>
            <a href="#offers" className="nav-item hover:text-[#C6922B]">
              {t.navOffers}
            </a>
            <a href="#contact" className="nav-item hover:text-white">
              {t.navContact}
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              id="langToggleBtn"
              type="button"
              onClick={toggleLang}
              aria-pressed={lang === "mr"}
              aria-label={
                lang === "mr" ? "Switch language to English" : "भाषा मराठीत बदला"
              }
              className={`px-2 sm:px-2.5 py-1.5 border text-[10px] sm:text-[11px] font-semibold tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                lang === "mr"
                  ? "border-[#C6922B] bg-[#C6922B]/15 text-[#FFD600]"
                  : "border-white/25 text-neutral-200 hover:border-[#C6922B] hover:text-[#C6922B]"
              }`}
            >
              <span className={lang === "mr" ? "font-bold underline" : "opacity-80"}>
                मराठी
              </span>{" "}
              /{" "}
              <span className={lang === "en" ? "font-bold underline" : "opacity-80"}>
                EN
              </span>
            </button>

            <button
              id="adminNavBtn"
              type="button"
              onClick={() => {
                closeMobileMenu();
                openAdminModal();
              }}
              aria-label={
                isAdminLoggedIn
                  ? "Open Admin Dashboard (Signed in)"
                  : "Open Admin Login"
              }
              className="inline-flex items-center gap-1.5 bg-[#073B91] hover:bg-[#0A4CB8] text-white border border-white/20 px-2.5 sm:px-3.5 py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap"
            >
              {isAdminLoggedIn && (
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"
                />
              )}
              <span>{t.btnAdmin}</span>
            </button>

            <button
              id="mobileMenuBtn"
              type="button"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 border border-white/20 text-neutral-200 hover:bg-white/10 cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobileMenu"
          className="lg:hidden border-t border-white/10 bg-[#141414] px-4 sm:px-6 py-4 space-y-2 text-xs uppercase tracking-[0.18em]"
        >
          <a
            href="#home"
            onClick={closeMobileMenu}
            className="block py-2 text-neutral-200 hover:text-[#C6922B]"
          >
            {t.navHome}
          </a>
          <a
            href="#about"
            onClick={closeMobileMenu}
            className="block py-2 text-neutral-200 hover:text-[#C6922B]"
          >
            {t.navAbout}
          </a>
          <a
            href="#models"
            onClick={closeMobileMenu}
            className="block py-2 text-neutral-200 hover:text-[#C6922B]"
          >
            {t.navVehicles}
          </a>
          <a
            href="#finance"
            onClick={closeMobileMenu}
            className="block py-2 text-[#C6922B] font-bold hover:text-white"
          >
            {t.navFinance}
          </a>
          <a
            href="#offers"
            onClick={closeMobileMenu}
            className="block py-2 text-[#C6922B] font-bold hover:text-white"
          >
            {t.navOffers}
          </a>
          <a
            href="#contact"
            onClick={closeMobileMenu}
            className="block py-2 text-neutral-200 hover:text-[#C6922B]"
          >
            {t.navContact}
          </a>
          <button
            type="button"
            onClick={() => {
              closeMobileMenu();
              openBookingModal("Bajaj Chetak 3502");
            }}
            className="w-full mt-2 py-2.5 btn-crimson font-bold uppercase tracking-[0.16em] cursor-pointer"
          >
            {t.btnBookNow}
          </button>
        </div>
      )}
    </header>
  );
}
