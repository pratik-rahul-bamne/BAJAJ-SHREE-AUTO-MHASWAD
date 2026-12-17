import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { readAuditLogs } from "@/lib/store";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const logs = await readAuditLogs();
  return NextResponse.json({ ok: true, logs });
}
