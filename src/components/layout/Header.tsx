"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function Header() {
  const { offer, t, toggleLang, openAdminModal, openBookingModal } =
    useStore();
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

      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
        <a
          href="#home"
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0"
        >
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-black border border-[#C6922B]/60 p-0.5 flex items-center justify-center shrink-0 overflow-hidden shadow">
            <img
              src="/assets/images/shree-auto-logo.webp"
              alt="Bajaj Shree Auto Mhaswad official dealership logo with Bajaj emblem"
              width={56}
              height={56}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="font-serif-display text-sm sm:text-base font-bold tracking-wide text-white truncate">
              Bajaj Shree Auto
            </div>
            <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.24em] text-[#C6922B] font-semibold truncate">
              Mhaswad &bull; Bajaj Dealership
            </div>
          </div>
        </a>

        <div className="flex items-center gap-3 lg:gap-5 shrink-0">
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

          <div className="flex items-center gap-2">
            <button
              id="langToggleBtn"
              type="button"
              onClick={toggleLang}
              className="px-2.5 py-1.5 border border-white/25 text-[10px] sm:text-[11px] font-semibold tracking-wider text-neutral-200 hover:border-[#C6922B] hover:text-[#C6922B] transition-colors cursor-pointer"
            >
              मराठी / EN
            </button>
            <button
              type="button"
              onClick={openAdminModal}
              className="bg-[#073B91] hover:bg-[#0A4CB8] text-white border border-white/20 px-3 sm:px-3.5 py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
            >
              Admin
            </button>
            <button
              id="mobileMenuBtn"
              type="button"
              aria-label="Toggle Menu"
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
