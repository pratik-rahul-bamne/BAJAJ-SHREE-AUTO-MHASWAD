"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function Header() {
  const { offer, t, toggleLang, openAdminModal, openBookingModal } =
    useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobileMenu = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0D0D0D] text-white border-b border-white/10">
      {offer.bannerVisible && (
        <div
          id="liveOfferBanner"
          className="bg-[#C6922B] text-[#0D0D0D] text-[10px] sm:text-xs font-bold tracking-[0.12em] uppercase py-1.5 px-3 text-center leading-snug"
        >
          <span id="bannerText">{offer.bannerText}</span>
        </div>
      )}

      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <a href="#home" className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 border border-[#C6922B] flex items-center justify-center shrink-0">
            <span className="font-serif-display font-bold text-[#C6922B] text-base leading-none">
              B
            </span>
          </div>
          <div className="truncate">
            <div className="font-serif-display text-sm sm:text-base font-bold tracking-wide text-white truncate">
              Bajaj Shree Auto
            </div>
            <div className="text-[9px] uppercase tracking-[0.26em] text-[#C6922B]">
              Mhaswad &bull; Est. Satara
            </div>
          </div>
        </a>

        <div className="flex items-center gap-5 lg:gap-7 shrink-0">
          <nav className="hidden lg:flex items-center gap-6 text-neutral-300">
            <a href="#home" className="nav-item active hover:text-white">
              {t.navHome}
            </a>
            <a href="#about" className="nav-item hover:text-white">
              {t.navAbout}
            </a>
            <a href="#models" className="nav-item hover:text-white">
              {t.navModels}
            </a>
            <a href="#gallery" className="nav-item hover:text-white">
              {t.navGallery}
            </a>
            <a href="#contact" className="nav-item hover:text-white">
              {t.navContact}
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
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
              className="btn-crimson px-3.5 sm:px-4 py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] cursor-pointer"
            >
              Admin
            </button>
            <button
              id="mobileMenuBtn"
              type="button"
              aria-label="Toggle Menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 border border-white/20 text-neutral-200 hover:bg-white/10"
            >
              <Menu className="w-4 h-4" />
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
            {t.navModels}
          </a>
          <a
            href="#gallery"
            onClick={closeMobileMenu}
            className="block py-2 text-neutral-200 hover:text-[#C6922B]"
          >
            {t.navGallery}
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
            className="w-full mt-2 py-2.5 btn-crimson font-bold uppercase tracking-[0.16em]"
          >
            {t.btnBookNow}
          </button>
        </div>
      )}
    </header>
  );
}
