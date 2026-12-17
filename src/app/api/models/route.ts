import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import {
  readJsonBodyWithLimit,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/security";
import { appendAuditLog, readStore, updateStore } from "@/lib/store";
import type {
  BikeCategory,
  BikeStatus,
  ImagePresetKey,
  VehicleModel,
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

export async function GET() {
  const store = await readStore();
  return NextResponse.json({ ok: true, models: store.models });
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

  const item: VehicleModel = {
    id: rawId || `model-${Date.now()}`,
    name,
    category,
    status,
    engine,
    range,
    offer,
    speed: sanitizeText(body.speed, 60),
    brakes: sanitizeText(body.brakes, 80),
    storage: sanitizeText(body.storage, 80) || "Showroom Ready",
    warranty: sanitizeText(body.warranty, 80) || "Bajaj Standard",
    preset,
    desc: sanitizeText(body.desc, 600),
  };

  const store = await updateStore((current) => {
    const models = [...current.models];
    const idx = models.findIndex((m) => m.id === item.id);
    if (idx >= 0) {
      models[idx] = item;
    } else {
      models.push(item);
    }
    return { ...current, models };
  });

  await appendAuditLog(
    "MODEL_SAVED",
    getClientIp(request),
    `Saved model ${item.name} (${item.id})`
  );

  return NextResponse.json({ ok: true, models: store.models, model: item });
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

  const store = await updateStore((current) => ({
    ...current,
    models: current.models.filter((m) => m.id !== id),
  }));

  await appendAuditLog(
    "MODEL_DELETED",
    getClientIp(request),
    `Deleted model ${id}`
  );

  return NextResponse.json({ ok: true, models: store.models });
}
