import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  MissingStatelessSecretError,
  createAdminToken,
  isHttpsRequest,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { readJsonBodyWithLimit, verifySameOrigin } from "@/lib/security";
import { appendAuditLog, readStore, verifyPasscode } from "@/lib/store";

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const ip = getClientIp(request);
  const limit = checkRateLimit(`admin-login:${ip}`, 8, 10 * 60 * 1000);
  if (!limit.allowed) {
    await appendAuditLog("LOGIN_RATE_LIMITED", ip, "Blocked after 8 attempts");
    return NextResponse.json(
      {
        ok: false,
        error: `Too many login attempts. Please wait ${limit.retryAfterSec}s and try again.`,
      },
      { status: 429 }
    );
  }

  const parsed = await readJsonBodyWithLimit<{
    username?: string;
    passcode?: string;
  }>(request, 4096);
  if (!parsed.ok) return parsed.response;

  const username = (parsed.data.username || "").trim().toLowerCase();
  const passcode = (parsed.data.passcode || "").trim();

  try {
    const store = await readStore();
    if (username !== "admin" || !verifyPasscode(passcode, store.adminPassHash)) {
      await appendAuditLog(
        "LOGIN_FAILED",
        ip,
        `Failed login attempt for username "${username || "(empty)"}"`
      );
      return NextResponse.json(
        { ok: false, error: "Invalid credentials." },
        { status: 401 }
      );
    }

    const token = await createAdminToken(store.tokenVersion);
    await appendAuditLog("LOGIN_SUCCESS", ip, "Admin signed in");

    const response = NextResponse.json({
      ok: true,
      authenticated: true,
      mustChangePasscode: store.mustChangePasscode,
    });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "strict",
      secure: isHttpsRequest(request),
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return response;
  } catch (err) {
    if (err instanceof MissingStatelessSecretError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Server storage error during login." },
      { status: 500 }
    );
  }
}
