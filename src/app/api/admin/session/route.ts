import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { readStore } from "@/lib/store";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ ok: true, authenticated: false });
  }
  const store = await readStore();
  return NextResponse.json({
    ok: true,
    authenticated: true,
    mustChangePasscode: store.mustChangePasscode,
  });
}
