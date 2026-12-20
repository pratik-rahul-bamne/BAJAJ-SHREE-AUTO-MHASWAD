"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Images, MessageCircle, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { buildWhatsAppUrl } from "@/data/dealership";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import {
  getFallbackVehicleImage,
  getVehicleGalleryImages,
} from "@/lib/vehicleMedia";

export function VehicleDetailModal() {
  const {
    models,
    contact,
    t,
    detailVehicleId,
    closeVehicleDetail,
    openBookingModal,
  } = useStore();
  const [activeIdx, setActiveIdx] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  const vehicle = models.find((m) => m.id === detailVehicleId) || null;
  const gallery = vehicle ? getVehicleGalleryImages(vehicle) : [];
  const fallbackImg = vehicle ? getFallbackVehicleImage(vehicle) : "";

  useEffect(() => {
    setActiveIdx(0);
  }, [detailVehicleId]);

  useDialogA11y(Boolean(vehicle), closeVehicleDetail, dialogRef);

  if (!vehicle) return null;

  const safeIdx = gallery.length > 0 ? activeIdx % gallery.length : 0;
  const currentImg = gallery[safeIdx] || fallbackImg;
  const hasUploadedPhotos = Boolean(vehicle.photos && vehicle.photos.length > 0);

  return (
    <div
      ref={dialogRef}
      id="vehicleDetailModal"
      role="dialog"
      aria-modal="true"
      aria-label={`${vehicle.name} details gallery`}
      tabIndex={-1}
      className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-sm"
    >
      <div className="bg-[#0D0D0D] border border-[#C6922B]/40 w-full max-w-5xl max-h-[92dvh] text-white flex flex-col overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="eyebrow text-[#C6922B]">
              {vehicle.category} &bull; {vehicle.status}
            </div>
            <h3 className="font-serif-display text-xl sm:text-2xl font-bold truncate">
              {vehicle.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={closeVehicleDetail}
            aria-label="Close vehicle details"
            className="p-2 border border-white/20 text-neutral-300 hover:text-white hover:border-[#C6922B] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Gallery Column */}
          <div className="lg:col-span-7 space-y-3">
            <div className="relative bg-[#141414] border border-white/15 aspect-[16/10] flex items-center justify-center overflow-hidden p-3">
              <img
                src={currentImg}
                onError={(e) => {
                  if (fallbackImg && e.currentTarget.src !== fallbackImg) {
                    e.currentTarget.src = fallbackImg;
                  }
                }}
                alt={`${vehicle.name} view ${safeIdx + 1}`}
                className="w-full h-full object-contain"
              />

              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 bg-[#0D0D0D]/90 border border-white/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-neutral-200">
                <Images className="w-3 h-3 text-[#C6922B]" />
                {hasUploadedPhotos
                  ? `${safeIdx + 1} / ${gallery.length}`
                  : t.detailPreviewBadge}
              </span>

              {hasUploadedPhotos && safeIdx === 0 && (
                <span className="absolute top-3 right-3 bg-[#C6922B] text-black px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                  {t.detailPrimaryBadge}
                </span>
              )}

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIdx(
                        (safeIdx - 1 + gallery.length) % gallery.length
                      )
                    }
                    aria-label="Previous vehicle photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-[#0D0D0D]/85 border border-white/25 text-white hover:border-[#C6922B] cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIdx((safeIdx + 1) % gallery.length)}
                    aria-label="Next vehicle photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-[#0D0D0D]/85 border border-white/25 text-white hover:border-[#C6922B] cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`bg-[#141414] border aspect-[16/11] p-1 overflow-hidden cursor-pointer transition-colors ${
                      idx === safeIdx
                        ? "border-[#C6922B]"
                        : "border-white/15 hover:border-white/40"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      onError={(e) => {
                        if (fallbackImg && e.currentTarget.src !== fallbackImg) {
                          e.currentTarget.src = fallbackImg;
                        }
                      }}
                      alt={`${vehicle.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Specifications & Actions Column */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              {vehicle.desc && (
                <p className="text-sm text-neutral-300 leading-relaxed">
                  {vehicle.desc}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 bg-[#141414] border border-white/10">
                  <div className="text-[10px] uppercase tracking-wider text-neutral-400">
                    Battery / Engine
                  </div>
                  <div className="font-bold text-white mt-0.5">
                    {vehicle.engine}
                  </div>
                </div>
                <div className="p-3 bg-[#141414] border border-white/10">
                  <div className="text-[10px] uppercase tracking-wider text-neutral-400">
                    Range / Type
                  </div>
                  <div className="font-bold text-white mt-0.5">
                    {vehicle.range}
                  </div>
                </div>
                <div className="p-3 bg-[#141414] border border-white/10">
                  <div className="text-[10px] uppercase tracking-wider text-neutral-400">
                    Top Speed / Class
                  </div>
                  <div className="font-bold text-white mt-0.5">
                    {vehicle.speed || "Ask Showroom"}
                  </div>
                </div>
                <div className="p-3 bg-[#141414] border border-white/10">
                  <div className="text-[10px] uppercase tracking-wider text-neutral-400">
                    Brakes
                  </div>
                  <div className="font-bold text-white mt-0.5">
                    {vehicle.brakes || "Ask Showroom"}
                  </div>
                </div>
                <div className="p-3 bg-[#141414] border border-white/10">
                  <div className="text-[10px] uppercase tracking-wider text-neutral-400">
                    Storage / Console
                  </div>
                  <div className="font-bold text-white mt-0.5">
                    {vehicle.storage || "Showroom Ready"}
                  </div>
                </div>
                <div className="p-3 bg-[#141414] border border-white/10">
                  <div className="text-[10px] uppercase tracking-wider text-neutral-400">
                    Warranty
                  </div>
                  <div className="font-bold text-white mt-0.5">
                    {vehicle.warranty || "Bajaj Standard"}
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-[#061326] border border-[#073B91] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-neutral-300">
                    {vehicle.price ? t.detailPriceLabel : t.detailTagLabel}
                  </div>
                  <div className="text-sm font-bold text-[#FFD600]">
                    {vehicle.price || vehicle.offer}
                  </div>
                </div>
                {vehicle.price && (
                  <span className="text-xs font-semibold text-white bg-[#073B91] px-2.5 py-1">
                    {vehicle.offer}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  closeVehicleDetail();
                  openBookingModal(vehicle.name);
                }}
                className="flex-1 py-3 px-4 btn-crimson text-xs font-bold uppercase tracking-[0.16em] cursor-pointer text-center"
              >
                {t.btnEnquireNow}
              </button>
              <a
                href={buildWhatsAppUrl(
                  `Hello Bajaj Shree Auto Mhaswad, I would like to enquire about ${vehicle.name}.`,
                  contact.whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-3 px-4 border border-[#C6922B]/60 text-[#C6922B] hover:bg-[#C6922B]/15 text-xs font-bold uppercase tracking-[0.14em]"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
