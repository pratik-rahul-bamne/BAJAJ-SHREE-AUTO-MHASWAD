import { NextResponse } from "next/server";
import { PHOTO_ID_PATTERN, readVehiclePhotoBlob } from "@/lib/store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || !PHOTO_ID_PATTERN.test(id)) {
    return NextResponse.json(
      { ok: false, error: "Invalid photo id." },
      { status: 400 }
    );
  }

  const blob = await readVehiclePhotoBlob(id);
  if (!blob) {
    return NextResponse.json(
      { ok: false, error: "Vehicle photo not found." },
      { status: 404 }
    );
  }

  return new NextResponse(new Uint8Array(blob.buffer), {
    status: 200,
    headers: {
      "Content-Type": blob.mimeType,
      "Content-Length": String(blob.buffer.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
