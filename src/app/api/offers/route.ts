import { NextResponse } from "next/server";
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
  const store = await readStore();
  return NextResponse.json({ ok: true, offer: store.offer });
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
  const amount = sanitizeText(parsed.data.amount, 40);
  const subtext = sanitizeText(parsed.data.subtext, 200);
  const bannerText = sanitizeText(parsed.data.bannerText, 220);

  if (!badge || !amount || !subtext || !bannerText) {
    return NextResponse.json(
      { ok: false, error: "All offer fields are required." },
      { status: 400 }
    );
  }

  const nextOffer: LiveOffer = {
    badge,
    amount,
    subtext,
    bannerText,
    bannerVisible: Boolean(parsed.data.bannerVisible),
  };

  const store = await updateStore((current) => ({
    ...current,
    offer: nextOffer,
  }));

  await appendAuditLog(
    "OFFER_UPDATED",
    getClientIp(request),
    `Updated offer (${nextOffer.amount}, banner ${nextOffer.bannerVisible ? "ON" : "OFF"})`
  );

  return NextResponse.json({ ok: true, offer: store.offer });
}
