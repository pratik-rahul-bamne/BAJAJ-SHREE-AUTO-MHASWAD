import { NextResponse } from "next/server";
import { readEnquiries, readStore } from "@/lib/store";

export async function GET() {
  const [store, enquiries] = await Promise.all([readStore(), readEnquiries()]);
  return NextResponse.json({
    ok: true,
    modelsCount: store.models.length,
    enquiriesCount: enquiries.length,
  });
}
