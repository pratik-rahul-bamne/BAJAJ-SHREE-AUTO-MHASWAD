import crypto from "crypto";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import { sanitizeText, verifySameOrigin } from "@/lib/security";
import {
  appendAuditLog,
  deleteVehiclePhotoBlob,
  PHOTO_ID_PATTERN,
  saveVehiclePhotoBlob,
} from "@/lib/store";
import type { VehiclePhoto, VehiclePhotoMime } from "@/types/dealership";

const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB per photo
const MAX_FILES_PER_REQUEST = 10;
const VEHICLE_ID_PATTERN = /^[a-zA-Z0-9_-]{2,64}$/;

const ALLOWED_DECLARED_MIMES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

function detectImageMimeFromMagicBytes(
  buffer: Buffer
): VehiclePhotoMime | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid multipart form data." },
      { status: 400 }
    );
  }

  const rawVehicleId = String(formData.get("vehicleId") ?? "").trim();
  const vehicleId =
    rawVehicleId && VEHICLE_ID_PATTERN.test(rawVehicleId)
      ? rawVehicleId
      : "pending";

  const entries = [
    ...formData.getAll("files"),
    ...formData.getAll("file"),
  ].filter((entry): entry is File => entry instanceof File);

  if (entries.length === 0) {
    return NextResponse.json(
      { ok: false, error: "Please select at least one image file to upload." },
      { status: 400 }
    );
  }

  if (entries.length > MAX_FILES_PER_REQUEST) {
    return NextResponse.json(
      {
        ok: false,
        error: `Upload at most ${MAX_FILES_PER_REQUEST} images at once.`,
      },
      { status: 400 }
    );
  }

  const uploadedPhotos: VehiclePhoto[] = [];

  try {
    for (const file of entries) {
      if (file.size <= 0) {
        return NextResponse.json(
          { ok: false, error: `File "${file.name}" is empty.` },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          {
            ok: false,
            error: `File "${file.name}" exceeds the 4 MB limit per photo.`,
          },
          { status: 413 }
        );
      }

      const declaredType = (file.type || "").toLowerCase();
      if (declaredType && !ALLOWED_DECLARED_MIMES.has(declaredType)) {
        return NextResponse.json(
          {
            ok: false,
            error: `Unsupported file type for "${file.name}". Allowed: JPG, JPEG, PNG, WEBP.`,
          },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      if (buffer.length > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          {
            ok: false,
            error: `File "${file.name}" exceeds the 4 MB limit per photo.`,
          },
          { status: 413 }
        );
      }

      const detectedMime = detectImageMimeFromMagicBytes(buffer);
      if (!detectedMime) {
        return NextResponse.json(
          {
            ok: false,
            error: `"${file.name}" is not a valid JPG, PNG, or WEBP image.`,
          },
          { status: 400 }
        );
      }

      const normalizedDeclared =
        declaredType === "image/jpg" ? "image/jpeg" : declaredType;
      if (normalizedDeclared && normalizedDeclared !== detectedMime) {
        return NextResponse.json(
          {
            ok: false,
            error: `Image content for "${file.name}" does not match its declared type.`,
          },
          { status: 400 }
        );
      }

      const photoId = `vphoto-${Date.now()}-${crypto
        .randomBytes(6)
        .toString("hex")}`;
      await saveVehiclePhotoBlob(photoId, detectedMime, buffer);

      const safeFileName =
        sanitizeText(file.name, 120).replace(/[^a-zA-Z0-9._ -]/g, "") ||
        `${photoId}.img`;

      uploadedPhotos.push({
        id: photoId,
        vehicleId,
        url: `/api/vehicle-photos/${photoId}`,
        fileName: safeFileName,
        mimeType: detectedMime,
        size: buffer.length,
        isPrimary: false,
        createdAt: new Date().toISOString(),
      });
    }
  } catch (err) {
    // Clean up any partial uploads in this failed batch
    await Promise.all(
      uploadedPhotos.map((p) => deleteVehiclePhotoBlob(p.id))
    );
    const msg =
      err instanceof Error ? err.message : "Failed to store vehicle photos.";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }

  await appendAuditLog(
    "PHOTO_UPLOADED",
    getClientIp(request),
    `Uploaded ${uploadedPhotos.length} vehicle photo(s) for ${vehicleId}`
  );

  return NextResponse.json({ ok: true, photos: uploadedPhotos });
}

export async function DELETE(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();
  if (!id || !PHOTO_ID_PATTERN.test(id)) {
    return NextResponse.json(
      { ok: false, error: "Valid photo id is required." },
      { status: 400 }
    );
  }

  await deleteVehiclePhotoBlob(id);
  return NextResponse.json({ ok: true, id });
}
