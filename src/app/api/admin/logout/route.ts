import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  isAdminAuthenticated,
  isHttpsRequest,
} from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import { verifySameOrigin } from "@/lib/security";
import { appendAuditLog, updateStore } from "@/lib/store";

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  if (await isAdminAuthenticated()) {
    await updateStore((current) => ({
      ...current,
      tokenVersion: current.tokenVersion + 1,
    }));
    await appendAuditLog(
      "LOGOUT",
      getClientIp(request),
      "Admin signed out & revoked active tokens"
    );
  }

  const response = NextResponse.json({ ok: true, authenticated: false });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: 0,
  });
  return response;
}
