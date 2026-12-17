import { NextResponse } from "next/server";
import { DEFAULT_MODELS, DEFAULT_OFFER } from "@/data/defaults";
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
    models: DEFAULT_MODELS.map((m) => ({ ...m })),
    offer: { ...DEFAULT_OFFER },
  }));

  await appendAuditLog(
    "RESET_DEFAULTS",
    getClientIp(request),
    "Restored default vehicle models and offer"
  );

  return NextResponse.json({
    ok: true,
    models: store.models,
    offer: store.offer,
  });
}
