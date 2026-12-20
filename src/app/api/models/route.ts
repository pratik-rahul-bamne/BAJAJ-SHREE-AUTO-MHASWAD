import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import {
  readJsonBodyWithLimit,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/security";
import {
  appendAuditLog,
  deleteVehiclePhotoBlob,
  PHOTO_ID_PATTERN,
  readStore,
  updateStore,
} from "@/lib/store";
import { normalizeVehiclePhotosPrimary } from "@/lib/vehicleMedia";
import type {
  BikeCategory,
  BikeStatus,
  ImagePresetKey,
  VehicleModel,
  VehiclePhoto,
  VehiclePhotoMime,
} from "@/types/dealership";

const ALLOWED_CATEGORIES = new Set<BikeCategory>([
  "Electric",
  "Sports",
  "Street",
  "Commuter",
]);

const ALLOWED_STATUSES = new Set<BikeStatus>([
  "Available",
  "Limited Stock",
  "Coming Soon",
  "Unavailable",
]);

const ALLOWED_PRESETS = new Set<ImagePresetKey>([
  "bankHeroGold",
  "bank3502",
  "bank3503",
  "bankExploded",
  "bankCockpit",
  "bankCrest",
  "bankRedBike",
  "bankBlueBike",
  "bankBlackBike",
]);

const ID_PATTERN = /^[a-zA-Z0-9_-]{2,64}$/;
const MAX_PHOTOS_PER_VEHICLE = 12;
const ALLOWED_PHOTO_MIMES = new Set<VehiclePhotoMime>([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function sanitizePhotosPayload(
  rawPhotos: unknown,
  vehicleId: string
): { ok: true; photos: VehiclePhoto[] } | { ok: false; error: string } {
  if (rawPhotos === undefined || rawPhotos === null) {
    return { ok: true, photos: [] };
  }
  if (!Array.isArray(rawPhotos)) {
    return { ok: false, error: "Invalid vehicle photos payload." };
  }
  if (rawPhotos.length > MAX_PHOTOS_PER_VEHICLE) {
    return {
      ok: false,
      error: `At most ${MAX_PHOTOS_PER_VEHICLE} photos are allowed per vehicle.`,
    };
  }

  const sanitized: VehiclePhoto[] = [];
  const seenIds = new Set<string>();

  for (const entry of rawPhotos) {
    if (!entry || typeof entry !== "object") {
      return { ok: false, error: "Invalid vehicle photo entry." };
    }
    const candidate = entry as Partial<VehiclePhoto>;
    const id = typeof candidate.id === "string" ? candidate.id.trim() : "";
    if (!PHOTO_ID_PATTERN.test(id)) {
      return { ok: false, error: "Invalid vehicle photo id." };
    }
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const expectedUrl = `/api/vehicle-photos/${id}`;
    if (candidate.url !== expectedUrl) {
      return { ok: false, error: "Invalid vehicle photo URL reference." };
    }

    const mimeType = candidate.mimeType as VehiclePhotoMime;
    if (!ALLOWED_PHOTO_MIMES.has(mimeType)) {
      return { ok: false, error: "Unsupported vehicle photo format." };
    }

    const size =
      typeof candidate.size === "number" &&
      Number.isFinite(candidate.size) &&
      candidate.size > 0 &&
      candidate.size <= 4 * 1024 * 1024
        ? Math.floor(candidate.size)
        : 0;
    if (size === 0) {
      return { ok: false, error: "Invalid vehicle photo size metadata." };
    }

    sanitized.push({
      id,
      vehicleId,
      url: expectedUrl,
      fileName: sanitizeText(candidate.fileName, 120) || id,
      mimeType,
      size,
      isPrimary: Boolean(candidate.isPrimary),
      createdAt:
        typeof candidate.createdAt === "string" && candidate.createdAt.length <= 40
          ? candidate.createdAt
          : new Date().toISOString(),
    });
  }

  return {
    ok: true,
    photos: normalizeVehiclePhotosPrimary(sanitized),
  };
}

export async function GET() {
  const [store, admin] = await Promise.all([readStore(), isAdminAuthenticated()]);
  const publishedModels = store.models.filter((m) => m.published !== false);
  return NextResponse.json({
    ok: true,
    models: publishedModels,
    ...(admin ? { allModels: store.models } : {}),
  });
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

  const parsed = await readJsonBodyWithLimit<Partial<VehicleModel>>(
    request,
    16384
  );
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
  const rawId = body.id?.trim();
  if (rawId && !ID_PATTERN.test(rawId)) {
    return NextResponse.json(
      { ok: false, error: "Invalid model id format." },
      { status: 400 }
    );
  }

  const name = sanitizeText(body.name, 80);
  const engine = sanitizeText(body.engine, 100);
  const range = sanitizeText(body.range, 100);
  const offer = sanitizeText(body.offer, 100);
  if (!name || !engine || !range || !offer) {
    return NextResponse.json(
      { ok: false, error: "Missing required model fields." },
      { status: 400 }
    );
  }

  const category = (body.category || "Electric") as BikeCategory;
  if (!ALLOWED_CATEGORIES.has(category)) {
    return NextResponse.json(
      { ok: false, error: "Invalid bike category." },
      { status: 400 }
    );
  }

  const status = (body.status || "Available") as BikeStatus;
  if (!ALLOWED_STATUSES.has(status)) {
    return NextResponse.json(
      { ok: false, error: "Invalid stock status." },
      { status: 400 }
    );
  }

  const preset = (body.preset || "bankRedBike") as ImagePresetKey;
  if (!ALLOWED_PRESETS.has(preset)) {
    return NextResponse.json(
      { ok: false, error: "Invalid image preset." },
      { status: 400 }
    );
  }

  const targetId = rawId || `model-${Date.now()}`;
  const validatedPhotos = sanitizePhotosPayload(body.photos, targetId);
  if (!validatedPhotos.ok) {
    return NextResponse.json(
      { ok: false, error: validatedPhotos.error },
      { status: 400 }
    );
  }

  const price = sanitizeText(body.price, 60);
  const published =
    typeof body.published === "boolean" ? body.published : true;

  const item: VehicleModel = {
    id: targetId,
    name,
    category,
    status,
    published,
    engine,
    range,
    ...(price ? { price } : {}),
    offer,
    speed: sanitizeText(body.speed, 60),
    brakes: sanitizeText(body.brakes, 80),
    storage: sanitizeText(body.storage, 80) || "Showroom Ready",
    warranty: sanitizeText(body.warranty, 80) || "Bajaj Standard",
    preset,
    desc: sanitizeText(body.desc, 600),
    ...(validatedPhotos.photos.length > 0
      ? { photos: validatedPhotos.photos }
      : {}),
  };

  let removedPhotoIds: string[] = [];

  const store = await updateStore((current) => {
    const models = [...current.models];
    const idx = models.findIndex((m) => m.id === item.id);
    if (idx >= 0) {
      const previousPhotos = models[idx].photos || [];
      const nextIds = new Set(validatedPhotos.photos.map((p) => p.id));
      removedPhotoIds = previousPhotos
        .filter((p) => !nextIds.has(p.id))
        .map((p) => p.id);
      models[idx] = item;
    } else {
      models.push(item);
    }
    return { ...current, models };
  });

  if (removedPhotoIds.length > 0) {
    await Promise.all(removedPhotoIds.map((pid) => deleteVehiclePhotoBlob(pid)));
  }

  await appendAuditLog(
    "MODEL_SAVED",
    getClientIp(request),
    `Saved model ${item.name} (${item.id}, ${item.published ? "published" : "unpublished"}, ${item.status})`
  );

  const publishedModels = store.models.filter((m) => m.published !== false);
  return NextResponse.json({
    ok: true,
    models: publishedModels,
    allModels: store.models,
    model: item,
  });
}

export async function PUT(request: Request) {
  return POST(request);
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
  if (!id || !ID_PATTERN.test(id)) {
    return NextResponse.json(
      { ok: false, error: "Valid model id is required." },
      { status: 400 }
    );
  }

  let deletedModelPhotos: string[] = [];

  const store = await updateStore((current) => {
    const target = current.models.find((m) => m.id === id);
    if (target?.photos?.length) {
      deletedModelPhotos = target.photos.map((p) => p.id);
    }
    return {
      ...current,
      models: current.models.filter((m) => m.id !== id),
    };
  });

  if (deletedModelPhotos.length > 0) {
    await Promise.all(
      deletedModelPhotos.map((pid) => deleteVehiclePhotoBlob(pid))
    );
  }

  await appendAuditLog(
    "MODEL_DELETED",
    getClientIp(request),
    `Deleted model ${id}`
  );

  const publishedModels = store.models.filter((m) => m.published !== false);
  return NextResponse.json({
    ok: true,
    models: publishedModels,
    allModels: store.models,
  });
}
