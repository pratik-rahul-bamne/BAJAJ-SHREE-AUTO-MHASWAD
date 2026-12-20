import crypto from "crypto";
import fs from "fs/promises";
import os from "os";
import path from "path";
import {
  DEFAULT_CONTACT,
  DEFAULT_MODELS,
  DEFAULT_OFFER,
  OFFER_CARDS,
} from "@/data/defaults";
import type {
  AuditLogEntry,
  DealershipContact,
  EnquiryRecord,
  EnquiryStatus,
  LiveOffer,
  OfferCardItem,
  VehicleModel,
  VehiclePhotoMime,
} from "@/types/dealership";

const LOCAL_DATA_DIR = path.join(process.cwd(), "data");
const TMP_DATA_DIR = path.join(os.tmpdir(), "bajaj-shree-auto-data");

const KV_STORE_KEY = "shree_auto:store:v1";
const KV_ENQUIRIES_KEY = "shree_auto:enquiries:v1";
const KV_AUDIT_KEY = "shree_auto:audit:v1";
const KV_PHOTO_PREFIX = "shree_auto:photo:v1:";

export const PHOTO_ID_PATTERN = /^vphoto-[a-zA-Z0-9_-]{6,64}$/;

const PHOTO_EXT_BY_MIME: Record<VehiclePhotoMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const PHOTO_MIME_BY_EXT: Record<string, VehiclePhotoMime> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const MAX_ENQUIRIES = 1000;
const MAX_AUDIT_ENTRIES = 200;

export interface StoreState {
  models: VehicleModel[];
  offer: LiveOffer;
  offerCards: OfferCardItem[];
  contact: DealershipContact;
  adminPassHash: string;
  sessionSecret: string;
  tokenVersion: number;
  mustChangePasscode: boolean;
  envPassSha?: string;
  passcodeCustomized?: boolean;
}

let fileQueue: Promise<unknown> = Promise.resolve();
let resolvedDataDir: string | null = null;

function withFileLock<T>(task: () => Promise<T>): Promise<T> {
  const next = fileQueue.then(task, task);
  fileQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim();
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim();
  if (url && token) {
    return { url: url.replace(/\/+$/, ""), token };
  }
  return null;
}

export function isRedisConfigured(): boolean {
  return getRedisConfig() !== null;
}

export function getStorageMode(): "redis" | "tmp-ephemeral" | "filesystem" {
  if (isRedisConfigured()) return "redis";
  if (process.env.VERCEL === "1" || resolvedDataDir === TMP_DATA_DIR) {
    return "tmp-ephemeral";
  }
  return "filesystem";
}

async function redisCommand<T = unknown>(
  args: Array<string>
): Promise<T | null> {
  const cfg = getRedisConfig();
  if (!cfg) return null;
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Redis REST error (${res.status})`);
  }
  const data = (await res.json()) as { result?: T; error?: string };
  if (data.error) {
    throw new Error(`Redis error: ${data.error}`);
  }
  return data.result ?? null;
}

export async function claimReplayNonce(
  nonce: string,
  ttlMs: number
): Promise<boolean> {
  const cfg = getRedisConfig();
  if (!cfg) return true;
  const result = await redisCommand<string | null>([
    "SET",
    `shree_auto:nonce:${nonce}`,
    "1",
    "PX",
    String(Math.max(1000, ttlMs)),
    "NX",
  ]);
  return result === "OK";
}

export function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(passcode, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPasscode(passcode: string, stored: string): boolean {
  const [salt, originalHex] = stored.split(":");
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

async function getWritableDataDir(): Promise<string> {
  if (resolvedDataDir) return resolvedDataDir;

  if (process.env.VERCEL !== "1") {
    try {
      await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
      const probe = path.join(LOCAL_DATA_DIR, `.write-test-${process.pid}`);
      await fs.writeFile(probe, "1", "utf-8");
      await fs.unlink(probe);
      resolvedDataDir = LOCAL_DATA_DIR;
      return resolvedDataDir;
    } catch {
      // Fall back to /tmp if project directory is read-only
    }
  }

  await fs.mkdir(TMP_DATA_DIR, { recursive: true });
  resolvedDataDir = TMP_DATA_DIR;
  return resolvedDataDir;
}

async function writeAtomicJson(fileName: string, data: unknown): Promise<void> {
  const dir = await getWritableDataDir();
  const targetPath = path.join(dir, fileName);
  const tmpPath = path.join(
    dir,
    `${fileName}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`
  );
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tmpPath, targetPath);
}

async function readLocalJson<T>(fileName: string): Promise<T | null> {
  try {
    const dir = await getWritableDataDir();
    const raw = await fs.readFile(path.join(dir, fileName), "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function sha256Hex(val: string): string {
  return crypto.createHash("sha256").update(val).digest("hex");
}

function getInitialStore(): StoreState {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  const initialPass = envPass || "shree2026";
  return {
    models: DEFAULT_MODELS.map((m) => ({ ...m, published: m.published ?? true })),
    offer: { ...DEFAULT_OFFER },
    offerCards: OFFER_CARDS.map((c) => ({ ...c, benefits: [...c.benefits] })),
    contact: { ...DEFAULT_CONTACT },
    adminPassHash: hashPasscode(initialPass),
    sessionSecret: crypto.randomBytes(32).toString("hex"),
    tokenVersion: 1,
    mustChangePasscode: !envPass || envPass === "shree2026",
    envPassSha: envPass ? sha256Hex(envPass) : undefined,
    passcodeCustomized: false,
  };
}

function normalizeStore(parsed: Partial<StoreState>): {
  state: StoreState;
  needsSave: boolean;
} {
  const hasSecret =
    typeof parsed.sessionSecret === "string" &&
    parsed.sessionSecret.length >= 32;
  const hasVer =
    typeof parsed.tokenVersion === "number" &&
    Number.isInteger(parsed.tokenVersion) &&
    parsed.tokenVersion >= 1;

  const initial = getInitialStore();
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  const currentEnvSha = envPass ? sha256Hex(envPass) : undefined;
  const passcodeCustomized = Boolean(parsed.passcodeCustomized);
  const envPassChanged =
    !passcodeCustomized &&
    Boolean(envPass) &&
    currentEnvSha !== parsed.envPassSha;

  const adminPassHash = envPassChanged
    ? hashPasscode(envPass as string)
    : parsed.adminPassHash || initial.adminPassHash;

  const rawModels = Array.isArray(parsed.models) ? parsed.models : initial.models;
  const models = rawModels.map((m) => ({
    ...m,
    published: m.published ?? true,
  }));

  const offer: LiveOffer = {
    ...initial.offer,
    ...(parsed.offer || {}),
  };

  const hasOfferCards = Array.isArray(parsed.offerCards);
  const offerCards = hasOfferCards
    ? (parsed.offerCards as OfferCardItem[]).map((c) => ({
        ...c,
        active: c.active ?? true,
      }))
    : initial.offerCards;

  const hasContact =
    parsed.contact &&
    typeof parsed.contact === "object" &&
    typeof parsed.contact.phoneDisplay === "string";
  const contact: DealershipContact = hasContact
    ? { ...initial.contact, ...parsed.contact }
    : initial.contact;

  const state: StoreState = {
    models,
    offer,
    offerCards,
    contact,
    adminPassHash,
    sessionSecret: hasSecret
      ? (parsed.sessionSecret as string)
      : initial.sessionSecret,
    tokenVersion: hasVer ? (parsed.tokenVersion as number) : 1,
    mustChangePasscode: envPassChanged
      ? envPass === "shree2026"
      : typeof parsed.mustChangePasscode === "boolean"
        ? parsed.mustChangePasscode
        : verifyPasscode("shree2026", adminPassHash),
    envPassSha: envPassChanged ? currentEnvSha : parsed.envPassSha,
    passcodeCustomized,
  };

  return {
    state,
    needsSave:
      !hasSecret ||
      !hasVer ||
      envPassChanged ||
      !hasOfferCards ||
      !hasContact ||
      typeof parsed.mustChangePasscode !== "boolean",
  };
}

async function readStoreUnsafe(): Promise<StoreState> {
  if (isRedisConfigured()) {
    const raw = await redisCommand<string | null>(["GET", KV_STORE_KEY]);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Partial<StoreState>;
        const { state, needsSave } = normalizeStore(parsed);
        if (needsSave) {
          await redisCommand(["SET", KV_STORE_KEY, JSON.stringify(state)]);
        }
        return state;
      } catch {
        // Fall through to initialize fresh store
      }
    }
    const initial = getInitialStore();
    await redisCommand(["SET", KV_STORE_KEY, JSON.stringify(initial)]);
    return initial;
  }

  const parsed = await readLocalJson<Partial<StoreState>>("store.json");
  if (parsed) {
    const { state, needsSave } = normalizeStore(parsed);
    if (needsSave) {
      await writeAtomicJson("store.json", state);
    }
    return state;
  }

  const initial = getInitialStore();
  await writeAtomicJson("store.json", initial);
  return initial;
}

async function writeStoreUnsafe(state: StoreState): Promise<void> {
  if (isRedisConfigured()) {
    await redisCommand(["SET", KV_STORE_KEY, JSON.stringify(state)]);
    return;
  }
  await writeAtomicJson("store.json", state);
}

export async function readStore(): Promise<StoreState> {
  return withFileLock(() => readStoreUnsafe());
}

export async function writeStore(state: StoreState): Promise<void> {
  return withFileLock(() => writeStoreUnsafe(state));
}

export async function updateStore(
  mutator: (current: StoreState) => StoreState | Promise<StoreState>
): Promise<StoreState> {
  return withFileLock(async () => {
    const current = await readStoreUnsafe();
    const updated = await mutator(current);
    await writeStoreUnsafe(updated);
    return updated;
  });
}

async function readEnquiriesUnsafe(): Promise<EnquiryRecord[]> {
  if (isRedisConfigured()) {
    const raw = await redisCommand<string | null>(["GET", KV_ENQUIRIES_KEY]);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  const parsed = await readLocalJson<EnquiryRecord[]>("enquiries.json");
  return Array.isArray(parsed) ? parsed : [];
}

async function writeEnquiriesUnsafe(list: EnquiryRecord[]): Promise<void> {
  if (isRedisConfigured()) {
    await redisCommand(["SET", KV_ENQUIRIES_KEY, JSON.stringify(list)]);
    return;
  }
  await writeAtomicJson("enquiries.json", list);
}

export async function readEnquiries(): Promise<EnquiryRecord[]> {
  return withFileLock(() => readEnquiriesUnsafe());
}

export async function appendEnquiry(
  record: EnquiryRecord
): Promise<EnquiryRecord[]> {
  return withFileLock(async () => {
    const list = await readEnquiriesUnsafe();
    const next = [record, ...list].slice(0, MAX_ENQUIRIES);
    await writeEnquiriesUnsafe(next);
    return next;
  });
}

export async function deleteEnquiry(id: string): Promise<EnquiryRecord[]> {
  return withFileLock(async () => {
    const list = await readEnquiriesUnsafe();
    const next = list.filter((item) => item.id !== id);
    await writeEnquiriesUnsafe(next);
    return next;
  });
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus,
  adminNote?: string
): Promise<EnquiryRecord[]> {
  return withFileLock(async () => {
    const list = await readEnquiriesUnsafe();
    const next = list.map((item) =>
      item.id === id
        ? {
            ...item,
            status,
            ...(adminNote !== undefined
              ? { adminNote: adminNote || undefined }
              : {}),
          }
        : item
    );
    await writeEnquiriesUnsafe(next);
    return next;
  });
}

async function readAuditLogsUnsafe(): Promise<AuditLogEntry[]> {
  if (isRedisConfigured()) {
    const raw = await redisCommand<string | null>(["GET", KV_AUDIT_KEY]);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  const parsed = await readLocalJson<AuditLogEntry[]>("audit.json");
  return Array.isArray(parsed) ? parsed : [];
}

async function writeAuditLogsUnsafe(list: AuditLogEntry[]): Promise<void> {
  if (isRedisConfigured()) {
    await redisCommand(["SET", KV_AUDIT_KEY, JSON.stringify(list)]);
    return;
  }
  await writeAtomicJson("audit.json", list);
}

export async function readAuditLogs(): Promise<AuditLogEntry[]> {
  return withFileLock(() => readAuditLogsUnsafe());
}

export async function appendAuditLog(
  action: string,
  ip: string,
  detail: string
): Promise<void> {
  try {
    await withFileLock(async () => {
      const list = await readAuditLogsUnsafe();
      const entry: AuditLogEntry = {
        id: `aud-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
        action,
        ip,
        detail: detail.slice(0, 200),
        createdAt: new Date().toISOString(),
      };
      const next = [entry, ...list].slice(0, MAX_AUDIT_ENTRIES);
      await writeAuditLogsUnsafe(next);
    });
  } catch {
    // Audit log write failure must never block core auth or enquiry flows
  }
}

interface StoredPhotoRecord {
  mimeType: VehiclePhotoMime;
  dataBase64: string;
}

async function getUploadsDir(): Promise<string> {
  const baseDir = await getWritableDataDir();
  const uploadsDir = path.join(baseDir, "uploads");
  await fs.mkdir(uploadsDir, { recursive: true });
  return uploadsDir;
}

/**
 * Persists an uploaded vehicle photo outside main store JSON records,
 * using Redis keys when configured or local filesystem uploads/.
 */
export async function saveVehiclePhotoBlob(
  photoId: string,
  mimeType: VehiclePhotoMime,
  buffer: Buffer
): Promise<void> {
  if (!PHOTO_ID_PATTERN.test(photoId)) {
    throw new Error("Invalid photo id.");
  }

  if (isRedisConfigured()) {
    const payload: StoredPhotoRecord = {
      mimeType,
      dataBase64: buffer.toString("base64"),
    };
    await redisCommand([
      "SET",
      `${KV_PHOTO_PREFIX}${photoId}`,
      JSON.stringify(payload),
    ]);
    return;
  }

  const uploadsDir = await getUploadsDir();
  const ext = PHOTO_EXT_BY_MIME[mimeType];
  const targetPath = path.join(uploadsDir, `${photoId}.${ext}`);
  const tmpPath = path.join(
    uploadsDir,
    `${photoId}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`
  );
  await fs.writeFile(tmpPath, buffer);
  await fs.rename(tmpPath, targetPath);
}

/**
 * Reads a persisted vehicle photo binary buffer and MIME type by photoId.
 */
export async function readVehiclePhotoBlob(
  photoId: string
): Promise<{ mimeType: VehiclePhotoMime; buffer: Buffer } | null> {
  if (!PHOTO_ID_PATTERN.test(photoId)) return null;

  if (isRedisConfigured()) {
    const raw = await redisCommand<string | null>([
      "GET",
      `${KV_PHOTO_PREFIX}${photoId}`,
    ]);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as StoredPhotoRecord;
      if (
        !parsed ||
        !parsed.dataBase64 ||
        !(parsed.mimeType in PHOTO_EXT_BY_MIME)
      ) {
        return null;
      }
      return {
        mimeType: parsed.mimeType,
        buffer: Buffer.from(parsed.dataBase64, "base64"),
      };
    } catch {
      return null;
    }
  }

  const uploadsDir = await getUploadsDir();
  for (const [ext, mimeType] of Object.entries(PHOTO_MIME_BY_EXT)) {
    try {
      const filePath = path.join(uploadsDir, `${photoId}.${ext}`);
      const buffer = await fs.readFile(filePath);
      return { mimeType, buffer };
    } catch {
      // Try next extension
    }
  }
  return null;
}

/**
 * Deletes an uploaded vehicle photo from Redis or local uploads directory.
 */
export async function deleteVehiclePhotoBlob(photoId: string): Promise<void> {
  if (!PHOTO_ID_PATTERN.test(photoId)) return;

  if (isRedisConfigured()) {
    try {
      await redisCommand(["DEL", `${KV_PHOTO_PREFIX}${photoId}`]);
    } catch {
      // Ignore cleanup errors
    }
    return;
  }

  try {
    const uploadsDir = await getUploadsDir();
    for (const ext of Object.keys(PHOTO_MIME_BY_EXT)) {
      const filePath = path.join(uploadsDir, `${photoId}.${ext}`);
      await fs.unlink(filePath).catch(() => undefined);
    }
  } catch {
    // Ignore cleanup errors
  }
}
