"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { GALLERY_ITEMS, IMAGE_BANK } from "@/data/defaults";
import { useStore } from "@/context/StoreContext";
import { useDialogA11y } from "@/hooks/useDialogA11y";

export function LightboxModal() {
  const { lightboxIndex, openLightboxByIndex, closeLightbox } = useStore();
  const [zoom, setZoom] = useState(1);
  const [ringColor, setRingColor] = useState("rgba(198,146,43,0.75)");
  const [ringGlow, setRingGlow] = useState("rgba(198,146,43,0.35)");
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setZoom(1);
  }, [lightboxIndex]);

  useDialogA11y(lightboxIndex !== null, closeLightbox, dialogRef);

  if (lightboxIndex === null) return null;

  const idx =
    ((lightboxIndex % GALLERY_ITEMS.length) + GALLERY_ITEMS.length) %
    GALLERY_ITEMS.length;
  const g = GALLERY_ITEMS[idx];

  return (
    <div
      ref={dialogRef}
      id="lightboxModal"
      role="dialog"
      aria-modal="true"
      aria-label={`${g.title} showcase gallery`}
      tabIndex={-1}
      className="fixed inset-0 z-[70] bg-black/95 flex flex-col justify-between p-4 sm:p-6"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <div id="lbSeries" className="eyebrow text-[#C6922B]">
            {g.series}
          </div>
          <div
            id="lbTitle"
            className="font-serif-display text-xl sm:text-2xl font-bold text-white"
          >
            {g.title}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span id="lbCounter" className="text-xs text-neutral-400 tabular-nums">
            {idx + 1} / {GALLERY_ITEMS.length}
          </span>
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close lightbox"
            className="p-2 border border-white/25 text-white hover:border-[#C6922B] hover:text-[#C6922B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
        <button
          type="button"
          onClick={() => openLightboxByIndex(idx - 1)}
          aria-label="Previous image"
          className="absolute left-0 sm:left-4 z-10 p-3 bg-[#141414] border border-white/20 text-white hover:border-[#C6922B] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="relative flex items-center justify-center w-full max-w-3xl h-full max-h-[66vh]">
          <div
            id="lbRing"
            className="turntable-ring absolute bottom-4 w-[75%] h-20 rounded-[50%] pointer-events-none"
            style={
              {
                "--ring-color": ringColor,
                "--ring-glow": ringGlow,
              } as React.CSSProperties
            }
          />
          <img
            id="lbImg"
            src={IMAGE_BANK[g.bank]}
            alt={g.title}
            className="relative z-[2] max-w-full max-h-[62vh] object-contain transition-transform duration-200"
            style={{ transform: `scale(${zoom})` }}
          />
        </div>

        <button
          type="button"
          onClick={() => openLightboxByIndex(idx + 1)}
          aria-label="Next image"
          className="absolute right-0 sm:right-4 z-10 p-3 bg-[#141414] border border-white/20 text-white hover:border-[#C6922B] cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
        <div className="flex items-center gap-2">
          <span className="eyebrow text-neutral-400 mr-1">
            Available Colours:
          </span>
          <button
            type="button"
            onClick={() => {
              setRingColor("#C6922B");
              setRingGlow("rgba(198,146,43,0.35)");
            }}
            aria-label="Highlight ring colour Gold"
            title="Gold"
            className="w-6 h-6 rounded-full bg-[#C6922B] border border-white/40 cursor-pointer"
          />
          <button
            type="button"
            onClick={() => {
              setRingColor("#3B82F6");
              setRingGlow("rgba(59,130,246,0.4)");
            }}
            aria-label="Highlight ring colour Indigo Blue"
            title="Indigo Blue"
            className="w-6 h-6 rounded-full bg-[#2563EB] border border-white/40 cursor-pointer"
          />
          <button
            type="button"
            onClick={() => {
              setRingColor("#C81D25");
              setRingGlow("rgba(200,29,37,0.4)");
            }}
            aria-label="Highlight ring colour Crimson Red"
            title="Crimson Red"
            className="w-6 h-6 rounded-full bg-[#C81D25] border border-white/40 cursor-pointer"
          />
          <button
            type="button"
            onClick={() => {
              setRingColor("#E5E7EB");
              setRingGlow("rgba(229,231,235,0.28)");
            }}
            aria-label="Highlight ring colour Cyber White"
            title="Cyber White"
            className="w-6 h-6 rounded-full bg-[#F3F4F6] border border-neutral-400 cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() =>
              setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(2)))
            }
            className="px-2.5 py-1 border border-white/20 text-white hover:border-[#C6922B] cursor-pointer"
          >
            -
          </button>
          <span
            id="lbZoomVal"
            className="px-2 text-neutral-300 tabular-nums"
          >
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() =>
              setZoom((z) => Math.min(2.2, +(z + 0.2).toFixed(2)))
            }
            className="px-2.5 py-1 border border-white/20 text-white hover:border-[#C6922B] cursor-pointer"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="px-2.5 py-1 border border-white/20 text-neutral-300 hover:text-white cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
