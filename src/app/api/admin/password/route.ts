import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminToken,
  isAdminAuthenticated,
  isHttpsRequest,
} from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import {
  readJsonBodyWithLimit,
  validatePasscodeStrength,
  verifySameOrigin,
} from "@/lib/security";
import {
  appendAuditLog,
  hashPasscode,
  readStore,
  updateStore,
  verifyPasscode,
} from "@/lib/store";

export async function PUT(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const parsed = await readJsonBodyWithLimit<{
    currentPasscode?: string;
    passcode?: string;
  }>(request, 4096);
  if (!parsed.ok) return parsed.response;

  const currentPasscode = (parsed.data.currentPasscode || "").trim();
  const newPasscode = (parsed.data.passcode || "").trim();

  const currentStore = await readStore();
  if (!verifyPasscode(currentPasscode, currentStore.adminPassHash)) {
    await appendAuditLog(
      "PASSWORD_CHANGE_FAILED",
      getClientIp(request),
      "Incorrect current passcode provided"
    );
    return NextResponse.json(
      { ok: false, error: "Current passcode is incorrect." },
      { status: 401 }
    );
  }

  const strengthError = validatePasscodeStrength(newPasscode);
  if (strengthError) {
    return NextResponse.json(
      { ok: false, error: strengthError },
      { status: 400 }
    );
  }

  const updated = await updateStore((store) => ({
    ...store,
    adminPassHash: hashPasscode(newPasscode),
    tokenVersion: store.tokenVersion + 1,
    mustChangePasscode: false,
    passcodeCustomized: true,
  }));

  await appendAuditLog(
    "PASSWORD_CHANGED",
    getClientIp(request),
    "Admin passcode rotated & prior sessions invalidated"
  );

  const freshToken = await createAdminToken(updated.tokenVersion);
  const response = NextResponse.json({
    ok: true,
    mustChangePasscode: false,
  });
  response.cookies.set(ADMIN_COOKIE_NAME, freshToken, {
    httpOnly: true,
    sameSite: "strict",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  return response;
}
