import { NextResponse } from "next/server";
import { createChallengeToken } from "@/lib/security";

export async function GET() {
  const token = await createChallengeToken();
  const turnstileEnabled = Boolean(
    process.env.TURNSTILE_SECRET_KEY?.trim() &&
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim()
  );

  return NextResponse.json(
    { ok: true, token, turnstileEnabled },
    { headers: { "Cache-Control": "no-store" } }
  );
}
