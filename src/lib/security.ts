import crypto from "crypto";
import { NextResponse } from "next/server";
import { getSessionSecret } from "@/lib/auth";
import { claimReplayNonce, isRedisConfigured } from "@/lib/store";

export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\s+/g, " ").slice(0, maxLen);
}

/**
 * Validates Origin/Referer and Sec-Fetch-Site headers on mutating endpoints
 * to prevent cross-site request forgery (CSRF).
 */
export function verifySameOrigin(request: Request): NextResponse | null {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite === "cross-site") {
    return NextResponse.json(
      { ok: false, error: "Forbidden cross-site request." },
      { status: 403 }
    );
  }

  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.trim();

  const allowedOrigins = new Set<string>();
  if (host) {
    allowedOrigins.add(`http://${host}`);
    allowedOrigins.add(`https://${host}`);
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl) {
    try {
      allowedOrigins.add(new URL(siteUrl).origin);
    } catch {
      // Ignore malformed env URL
    }
  }

  const origin = request.headers.get("origin");
  if (origin) {
    if (!allowedOrigins.has(origin)) {
      return NextResponse.json(
        { ok: false, error: "Forbidden origin." },
        { status: 403 }
      );
    }
    return null;
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (!allowedOrigins.has(refOrigin)) {
        return NextResponse.json(
          { ok: false, error: "Forbidden referer." },
          { status: 403 }
        );
      }
    } catch {
      return NextResponse.json(
        { ok: false, error: "Invalid referer." },
        { status: 403 }
      );
    }
  }

  return null;
}

/**
 * Reads and parses a JSON request body while enforcing a strict byte-size cap.
 */
export async function readJsonBodyWithLimit<T>(
  request: Request,
  maxBytes = 16384
): Promise<
  | { ok: true; data: T }
  | { ok: false; response: NextResponse }
> {
  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const len = Number(contentLength);
    if (Number.isFinite(len) && len > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json(
          { ok: false, error: "Request payload too large." },
          { status: 413 }
        ),
      };
    }
  }

  try {
    const text = await request.text();
    if (Buffer.byteLength(text, "utf-8") > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json(
          { ok: false, error: "Request payload too large." },
          { status: 413 }
        ),
      };
    }
    if (!text.trim()) {
      return {
        ok: false,
        response: NextResponse.json(
          { ok: false, error: "Empty request body." },
          { status: 400 }
        ),
      };
    }
    return { ok: true, data: JSON.parse(text) as T };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Invalid JSON payload." },
        { status: 400 }
      ),
    };
  }
}

const WEAK_PASSCODES = new Set([
  "shree2026",
  "admin",
  "admin123",
  "password",
  "password123",
  "12345678",
  "qwerty123",
]);

export function validatePasscodeStrength(passcode: string): string | null {
  if (passcode.length < 8) {
    return "Passcode must be at least 8 characters long.";
  }
  if (passcode.length > 128) {
    return "Passcode must be at most 128 characters.";
  }
  if (!/[a-zA-Z]/.test(passcode) || !/[0-9]/.test(passcode)) {
    return "Passcode must include both letters and numbers.";
  }
  if (WEAK_PASSCODES.has(passcode.toLowerCase())) {
    return "Please choose a stronger, non-default passcode.";
  }
  return null;
}

// Single-use signed challenge tokens for public enquiry form replay mitigation
const usedNonces = new Map<string, number>();
const MAX_NONCES = 3000;

function pruneUsedNonces(now: number) {
  for (const [nonce, exp] of usedNonces.entries()) {
    if (exp <= now) usedNonces.delete(nonce);
  }
}

export async function createChallengeToken(): Promise<string> {
  const secret = await getSessionSecret();
  const payload = JSON.stringify({
    purpose: "enquiry",
    nonce: crypto.randomBytes(12).toString("hex"),
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 15,
  });
  const encoded = Buffer.from(payload).toString("base64url");
  const sig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export async function verifyChallengeToken(
  token: string | undefined
): Promise<{ ok: boolean; error?: string }> {
  if (!token || typeof token !== "string") {
    return { ok: false, error: "Security check expired. Please refresh and try again." };
  }
  const parts = token.split(".");
  if (parts.length !== 2) {
    return { ok: false, error: "Invalid security token." };
  }
  const [encoded, sig] = parts;
  const secret = await getSessionSecret();
  const expected = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (
    sigBuf.length !== expBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expBuf)
  ) {
    return { ok: false, error: "Invalid security token." };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as { purpose?: string; nonce?: string; iat?: number; exp?: number };
    const now = Date.now();
    if (
      parsed.purpose !== "enquiry" ||
      typeof parsed.nonce !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= now
    ) {
      return { ok: false, error: "Verification expired. Please try again." };
    }

    if (isRedisConfigured()) {
      const fresh = await claimReplayNonce(parsed.nonce, parsed.exp - now);
      if (!fresh) {
        return {
          ok: false,
          error: "Duplicate submission detected. Please refresh.",
        };
      }
      return { ok: true };
    }

    if (usedNonces.size > 500) pruneUsedNonces(now);
    if (usedNonces.has(parsed.nonce)) {
      return {
        ok: false,
        error: "Duplicate submission detected. Please refresh.",
      };
    }
    if (usedNonces.size >= MAX_NONCES) {
      pruneUsedNonces(now);
    }
    usedNonces.set(parsed.nonce, parsed.exp);
    return { ok: true };
  } catch {
    return { ok: false, error: "Invalid security token." };
  }
}

export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp: string
): Promise<{ ok: boolean; error?: string }> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secretKey) {
    return { ok: true };
  }
  if (!token || !token.trim()) {
    return { ok: false, error: "Please complete the human verification check." };
  }

  try {
    const form = new URLSearchParams();
    form.set("secret", secretKey);
    form.set("response", token.trim());
    if (remoteIp && !remoteIp.startsWith("direct:")) {
      form.set("remoteip", remoteIp);
    }

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: form.toString(),
      }
    );
    const data = (await res.json()) as { success?: boolean };
    if (!res.ok || !data.success) {
      return { ok: false, error: "Human verification failed. Please retry." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Unable to verify human check right now." };
  }
}
