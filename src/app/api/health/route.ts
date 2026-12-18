import { NextResponse } from "next/server";
import { hasStatelessSessionSecret } from "@/lib/auth";
import {
  getStorageMode,
  isRedisConfigured,
  readEnquiries,
  readStore,
} from "@/lib/store";

export async function GET() {
  try {
    const [store, enquiries] = await Promise.all([readStore(), readEnquiries()]);
    const secretConfigured =
      hasStatelessSessionSecret() ||
      process.env.VERCEL !== "1" ||
      isRedisConfigured();

    return NextResponse.json({
      ok: true,
      modelsCount: store.models.length,
      enquiriesCount: enquiries.length,
      storageMode: getStorageMode(),
      secretConfigured,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Storage health check failed." },
      { status: 500 }
    );
  }
}
