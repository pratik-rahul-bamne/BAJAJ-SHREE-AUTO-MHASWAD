import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import {
  readJsonBodyWithLimit,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/security";
import { appendAuditLog, readStore, updateStore } from "@/lib/store";
import type { DealershipContact } from "@/types/dealership";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  const store = await readStore();
  return NextResponse.json({ ok: true, contact: store.contact });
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

  const parsed = await readJsonBodyWithLimit<Partial<DealershipContact>>(
    request,
    4096
  );
  if (!parsed.ok) return parsed.response;

  const phoneDisplay = sanitizeText(parsed.data.phoneDisplay, 20);
  const phoneDigits = phoneDisplay.replace(/\D/g, "");
  if (phoneDigits.length < 10 || phoneDigits.length > 13) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid 10–13 digit contact number." },
      { status: 400 }
    );
  }

  const rawWaDigits = sanitizeText(parsed.data.whatsappNumber, 20).replace(
    /\D/g,
    ""
  );
  const whatsappNumber =
    rawWaDigits.length === 10 ? `91${rawWaDigits}` : rawWaDigits;
  if (whatsappNumber.length < 10 || whatsappNumber.length > 15) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please enter a valid WhatsApp number (with country code, e.g. 917020991008).",
      },
      { status: 400 }
    );
  }

  const email = sanitizeText(parsed.data.email, 100);
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid dealership email address." },
      { status: 400 }
    );
  }

  const openingHours = sanitizeText(parsed.data.openingHours, 140);
  if (!openingHours) {
    return NextResponse.json(
      { ok: false, error: "Opening hours text is required." },
      { status: 400 }
    );
  }

  const nextContact: DealershipContact = {
    phoneDisplay,
    whatsappNumber,
    email,
    openingHours,
  };

  const store = await updateStore((current) => ({
    ...current,
    contact: nextContact,
  }));

  await appendAuditLog(
    "CONTACT_UPDATED",
    getClientIp(request),
    `Updated contact (${nextContact.phoneDisplay}, WA ${nextContact.whatsappNumber})`
  );

  return NextResponse.json({ ok: true, contact: store.contact });
}
