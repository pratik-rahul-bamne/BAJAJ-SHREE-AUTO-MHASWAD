import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import {
  readJsonBodyWithLimit,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/security";
import { appendAuditLog, updateStore } from "@/lib/store";
import type { OfferCardItem } from "@/types/dealership";

const ID_PATTERN = /^[a-zA-Z0-9_-]{2,64}$/;
const MAX_OFFER_CARDS = 12;

function isSafeLocalImageUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  return (
    trimmed.startsWith("/assets/images/") ||
    trimmed.startsWith("/api/vehicle-photos/")
  );
}

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const parsed = await readJsonBodyWithLimit<Partial<OfferCardItem>>(
    request,
    8192
  );
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
  const rawId = body.id?.trim();
  if (rawId && !ID_PATTERN.test(rawId)) {
    return NextResponse.json(
      { ok: false, error: "Invalid offer id format." },
      { status: 400 }
    );
  }

  const title = sanitizeText(body.title, 90);
  const badge = sanitizeText(body.badge, 70);
  const modelName = sanitizeText(body.modelName, 80) || "Bajaj Chetak 3502";
  const description = sanitizeText(body.description, 320);

  if (!title || !badge || !description) {
    return NextResponse.json(
      { ok: false, error: "Offer badge, title, and description are required." },
      { status: 400 }
    );
  }

  const image = isSafeLocalImageUrl(body.image)
    ? body.image.trim()
    : "/assets/images/chetak-3502.jpg";

  const rawBenefits = Array.isArray(body.benefits) ? body.benefits : [];
  const benefits = rawBenefits
    .map((b) => sanitizeText(b, 140))
    .filter(Boolean)
    .slice(0, 6);

  const card: OfferCardItem = {
    id: rawId || `offer-${Date.now()}`,
    badge,
    title,
    modelName,
    image,
    imageAlt: sanitizeText(body.imageAlt, 120) || `${title} at Shree Auto Mhaswad`,
    description,
    benefits:
      benefits.length > 0
        ? benefits
        : ["Contact Bajaj Shree Auto Mhaswad for confirmed offer details."],
    approvalNote:
      sanitizeText(body.approvalNote, 180) ||
      "Dealership-approved offer confirmation required.",
    active: typeof body.active === "boolean" ? body.active : true,
  };

  let overflow = false;
  const store = await updateStore((current) => {
    const cards = [...current.offerCards];
    const idx = cards.findIndex((c) => c.id === card.id);
    if (idx >= 0) {
      cards[idx] = card;
    } else if (cards.length >= MAX_OFFER_CARDS) {
      overflow = true;
      return current;
    } else {
      cards.push(card);
    }
    return { ...current, offerCards: cards };
  });

  if (overflow) {
    return NextResponse.json(
      { ok: false, error: `Maximum ${MAX_OFFER_CARDS} offer cards allowed.` },
      { status: 400 }
    );
  }

  await appendAuditLog(
    "OFFER_CARD_SAVED",
    getClientIp(request),
    `Saved offer "${card.title}" (${card.active ? "active" : "inactive"})`
  );

  return NextResponse.json({
    ok: true,
    offerCards: store.offerCards.filter((c) => c.active !== false),
    allOfferCards: store.offerCards,
    card,
  });
}

export async function PUT(request: Request) {
  return POST(request);
}

export async function DELETE(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();
  if (!id || !ID_PATTERN.test(id)) {
    return NextResponse.json(
      { ok: false, error: "Valid offer id is required." },
      { status: 400 }
    );
  }

  const store = await updateStore((current) => ({
    ...current,
    offerCards: current.offerCards.filter((c) => c.id !== id),
  }));

  await appendAuditLog(
    "OFFER_CARD_DELETED",
    getClientIp(request),
    `Deleted offer ${id}`
  );

  return NextResponse.json({
    ok: true,
    offerCards: store.offerCards.filter((c) => c.active !== false),
    allOfferCards: store.offerCards,
  });
}
