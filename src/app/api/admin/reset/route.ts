import { NextResponse } from "next/server";
import {
  DEFAULT_CONTACT,
  DEFAULT_MODELS,
  DEFAULT_OFFER,
  OFFER_CARDS,
} from "@/data/defaults";
import { isAdminAuthenticated } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import { verifySameOrigin } from "@/lib/security";
import { appendAuditLog, updateStore } from "@/lib/store";

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const store = await updateStore((current) => ({
    ...current,
    models: DEFAULT_MODELS.map((m) => ({ ...m, published: true })),
    offer: { ...DEFAULT_OFFER },
    offerCards: OFFER_CARDS.map((c) => ({ ...c, benefits: [...c.benefits] })),
    contact: { ...DEFAULT_CONTACT },
  }));

  await appendAuditLog(
    "RESET_DEFAULTS",
    getClientIp(request),
    "Restored default vehicle models, offers, and contact details"
  );

  return NextResponse.json({
    ok: true,
    models: store.models,
    allModels: store.models,
    offer: store.offer,
    offerCards: store.offerCards,
    allOfferCards: store.offerCards,
    contact: store.contact,
  });
}
