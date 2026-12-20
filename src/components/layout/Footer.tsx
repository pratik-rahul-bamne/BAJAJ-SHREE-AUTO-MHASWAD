"use client";

import { useStore } from "@/context/StoreContext";

export function Footer() {
  const { contact, t } = useStore();

  return (
    <footer className="bg-black text-neutral-400 border-t border-white/10 py-5 px-4 text-xs">
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="eyebrow text-neutral-300">{t.footerTagline}</div>
        <div>
          &copy; 2026 Bajaj Shree Auto Mhaswad &bull; {contact.email} &bull;{" "}
          {contact.phoneDisplay}
        </div>
      </div>
    </footer>
  );
}
