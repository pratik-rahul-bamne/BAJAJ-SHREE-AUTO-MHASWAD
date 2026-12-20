import crypto from "crypto";
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { DEALERSHIP, buildWhatsAppUrl } from "@/data/dealership";
import { MissingStatelessSecretError, isAdminAuthenticated } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import {
  readJsonBodyWithLimit,
  sanitizeText,
  verifyChallengeToken,
  verifySameOrigin,
  verifyTurnstileToken,
} from "@/lib/security";
import {
  appendAuditLog,
  appendEnquiry,
  deleteEnquiry,
  readEnquiries,
  readStore,
  updateEnquiryStatus,
} from "@/lib/store";
import type { EnquiryRecord, EnquiryStatus } from "@/types/dealership";

const ALLOWED_ENQUIRY_STATUSES = new Set<EnquiryStatus>([
  "New",
  "Contacted",
  "Follow-up",
  "Closed",
]);

interface EnquiryPayload {
  name?: string;
  phone?: string;
  model?: string;
  color?: string;
  message?: string;
  website?: string;
  challengeToken?: string;
  turnstileToken?: string;
}

const ENQUIRY_ID_PATTERN = /^enq-[0-9]+(?:-[a-zA-Z0-9]+)?$/;

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 }
    );
  }
  const enquiries = await readEnquiries();
  return NextResponse.json({ ok: true, enquiries });
}

export async function PATCH(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const parsed = await readJsonBodyWithLimit<{
    id?: string;
    status?: string;
    adminNote?: string;
  }>(request, 4096);
  if (!parsed.ok) return parsed.response;

  const id = parsed.data.id?.trim() || "";
  if (!ENQUIRY_ID_PATTERN.test(id)) {
    return NextResponse.json(
      { ok: false, error: "Valid enquiry id is required." },
      { status: 400 }
    );
  }

  const status = parsed.data.status as EnquiryStatus;
  if (!ALLOWED_ENQUIRY_STATUSES.has(status)) {
    return NextResponse.json(
      { ok: false, error: "Invalid enquiry status." },
      { status: 400 }
    );
  }

  const adminNote =
    parsed.data.adminNote !== undefined
      ? sanitizeText(parsed.data.adminNote, 300)
      : undefined;

  const enquiries = await updateEnquiryStatus(id, status, adminNote);
  await appendAuditLog(
    "ENQUIRY_STATUS_UPDATED",
    getClientIp(request),
    `Marked enquiry ${id} as ${status}`
  );
  return NextResponse.json({ ok: true, enquiries });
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
  if (!id || !ENQUIRY_ID_PATTERN.test(id)) {
    return NextResponse.json(
      { ok: false, error: "Valid enquiry id is required." },
      { status: 400 }
    );
  }

  const enquiries = await deleteEnquiry(id);
  await appendAuditLog(
    "ENQUIRY_DELETED",
    getClientIp(request),
    `Removed enquiry ${id}`
  );
  return NextResponse.json({ ok: true, enquiries });
}

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const ip = getClientIp(request);
  const limit = checkRateLimit(`enquiry:${ip}`, 12, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many requests. Please wait ${limit.retryAfterSec}s or call 7020991008 directly.`,
      },
      { status: 429 }
    );
  }

  const parsed = await readJsonBodyWithLimit<EnquiryPayload>(request, 8192);
  if (!parsed.ok) return parsed.response;

  try {
    const body = parsed.data;

    // Silent honeypot rejection for automated bots
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true, emailSent: false });
    }

    const challengeCheck = await verifyChallengeToken(body.challengeToken);
    if (!challengeCheck.ok) {
      return NextResponse.json(
        { ok: false, error: challengeCheck.error || "Security check failed." },
        { status: 403 }
      );
    }

    const turnstileCheck = await verifyTurnstileToken(body.turnstileToken, ip);
    if (!turnstileCheck.ok) {
      return NextResponse.json(
        { ok: false, error: turnstileCheck.error || "Captcha check failed." },
        { status: 403 }
      );
    }

    const name = sanitizeText(body.name, 100);
    const phone = sanitizeText(body.phone, 20);
    const phoneDigits = phone.replace(/\D/g, "");
    const model = sanitizeText(body.model, 120) || "Bajaj Chetak 3502";
    const color = sanitizeText(body.color, 60) || "Brooklyn Black";
    const message = sanitizeText(body.message, 1000);

    if (name.length < 2) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please enter your full name (at least 2 characters).",
        },
        { status: 400 }
      );
    }

    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const summaryText = `Booking / Price Enquiry - Bajaj Shree Auto Mhaswad\nName: ${name}\nMobile: ${phone}\nModel: ${model}\nPreferred Color: ${color}${
      message ? `\nMessage: ${message}` : ""
    }`;

    const currentStore = await readStore();
    let emailSent = false;
    const smtpHost = process.env.SMTP_HOST?.trim();
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.trim();
    const smtpPort = Number(process.env.SMTP_PORT || "587");
    const smtpSecure = process.env.SMTP_SECURE === "true";
    const toEmail =
      process.env.ENQUIRY_TO_EMAIL?.trim() ||
      currentStore.contact.email ||
      DEALERSHIP.email;
    const fromEmail = process.env.ENQUIRY_FROM_EMAIL?.trim() || smtpUser;

    if (smtpHost && smtpUser && smtpPass && fromEmail) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpSecure,
          auth: { user: smtpUser, pass: smtpPass },
        });
        await transporter.sendMail({
          from: `"Bajaj Shree Auto Website" <${fromEmail}>`,
          to: toEmail,
          subject: `New Enquiry: ${model} - ${name}`,
          text: summaryText,
        });
        emailSent = true;
      } catch {
        emailSent = false;
      }
    }

    const record: EnquiryRecord = {
      id: `enq-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
      name,
      phone,
      model,
      color,
      message: message || undefined,
      status: "New",
      emailSent,
      createdAt: new Date().toISOString(),
    };
    await appendEnquiry(record);

    const targetEmail = currentStore.contact.email || DEALERSHIP.email;
    const mailtoUrl = `mailto:${targetEmail}?subject=${encodeURIComponent(
      `New Enquiry: ${model} - ${name}`
    )}&body=${encodeURIComponent(summaryText)}`;

    return NextResponse.json({
      ok: true,
      enquiry: record,
      emailSent,
      mailtoUrl,
      whatsappUrl: buildWhatsAppUrl(
        summaryText,
        currentStore.contact.whatsappNumber
      ),
    });
  } catch (err) {
    if (err instanceof MissingStatelessSecretError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Unable to save booking request." },
      { status: 500 }
    );
  }
}
