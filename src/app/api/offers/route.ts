import { NextResponse } from "next/server";
import { DEFAULT_OFFER } from "@/data/defaults";
import { isAdminAuthenticated } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import {
  readJsonBodyWithLimit,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/security";
import { appendAuditLog, readStore, updateStore } from "@/lib/store";
import type { LiveOffer } from "@/types/dealership";

export async function GET() {
  const [store, admin] = await Promise.all([readStore(), isAdminAuthenticated()]);
  const activeOfferCards = store.offerCards.filter((c) => c.active !== false);
  return NextResponse.json({
    ok: true,
    offer: store.offer,
    offerCards: activeOfferCards,
    ...(admin ? { allOfferCards: store.offerCards } : {}),
  });
}

export async function PUT(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const parsed = await readJsonBodyWithLimit<Partial<LiveOffer>>(request, 8192);
  if (!parsed.ok) return parsed.response;

  const badge = sanitizeText(parsed.data.badge, 60);
  const amount = sanitizeText(parsed.data.amount, 60);
  const subtext = sanitizeText(parsed.data.subtext, 240);
  const bannerText = sanitizeText(parsed.data.bannerText, 240);

  if (!badge || !amount || !subtext || !bannerText) {
    return NextResponse.json(
      { ok: false, error: "All offer fields are required." },
      { status: 400 }
    );
  }

  const store = await updateStore((current) => {
    const nextOffer: LiveOffer = {
      badge,
      amount,
      subtext,
      bannerText,
      bannerVisible: Boolean(parsed.data.bannerVisible),
      highlightVisible:
        typeof parsed.data.highlightVisible === "boolean"
          ? parsed.data.highlightVisible
          : current.offer.highlightVisible ?? true,
      highlightEyebrow:
        sanitizeText(parsed.data.highlightEyebrow, 60) ||
        current.offer.highlightEyebrow ||
        DEFAULT_OFFER.highlightEyebrow,
      highlightTitle:
        sanitizeText(parsed.data.highlightTitle, 90) ||
        current.offer.highlightTitle ||
        DEFAULT_OFFER.highlightTitle,
      highlightSubtitle:
        sanitizeText(parsed.data.highlightSubtitle, 180) ||
        current.offer.highlightSubtitle ||
        DEFAULT_OFFER.highlightSubtitle,
      highlightCtaLabel:
        sanitizeText(parsed.data.highlightCtaLabel, 40) ||
        current.offer.highlightCtaLabel ||
        DEFAULT_OFFER.highlightCtaLabel,
    };

    return {
      ...current,
      offer: nextOffer,
    };
  });

  await appendAuditLog(
    "OFFER_UPDATED",
    getClientIp(request),
    `Updated promotions (${store.offer.amount}, banner ${store.offer.bannerVisible ? "ON" : "OFF"}, highlight ${store.offer.highlightVisible !== false ? "ON" : "OFF"})`
  );

  const activeOfferCards = store.offerCards.filter((c) => c.active !== false);
  return NextResponse.json({
    ok: true,
    offer: store.offer,
    offerCards: activeOfferCards,
    allOfferCards: store.offerCards,
  });
}
