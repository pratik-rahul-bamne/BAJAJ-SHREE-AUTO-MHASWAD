import { NextResponse } from "next/server";
import { MissingStatelessSecretError } from "@/lib/auth";
import { createChallengeToken } from "@/lib/security";

export async function GET() {
  try {
    const token = await createChallengeToken();
    const turnstileEnabled = Boolean(
      process.env.TURNSTILE_SECRET_KEY?.trim() &&
        process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim()
    );

    return NextResponse.json(
      { ok: true, token, turnstileEnabled },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    if (err instanceof MissingStatelessSecretError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Unable to initialize security check." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
