import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { DEFAULT_MODELS, DEFAULT_OFFER } from "@/data/defaults";
import type {
  AuditLogEntry,
  EnquiryRecord,
  LiveOffer,
  VehicleModel,
} from "@/types/dealership";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
const ENQUIRIES_PATH = path.join(DATA_DIR, "enquiries.json");
const AUDIT_PATH = path.join(DATA_DIR, "audit.json");

const MAX_ENQUIRIES = 1000;
const MAX_AUDIT_ENTRIES = 200;

export interface StoreState {
  models: VehicleModel[];
  offer: LiveOffer;
  adminPassHash: string;
  sessionSecret: string;
  tokenVersion: number;
  mustChangePasscode: boolean;
}

let fileQueue: Promise<unknown> = Promise.resolve();

function withFileLock<T>(task: () => Promise<T>): Promise<T> {
  const next = fileQueue.then(task, task);
  fileQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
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

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function writeAtomicJson(targetPath: string, data: unknown): Promise<void> {
  await ensureDataDir();
  const tmpPath = `${targetPath}.${process.pid}.${crypto
    .randomBytes(6)
    .toString("hex")}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tmpPath, targetPath);
}

function getInitialStore(): StoreState {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  const initialPass = envPass || "shree2026";
  return {
    models: DEFAULT_MODELS.map((m) => ({ ...m })),
    offer: { ...DEFAULT_OFFER },
    adminPassHash: hashPasscode(initialPass),
    sessionSecret: crypto.randomBytes(32).toString("hex"),
    tokenVersion: 1,
    mustChangePasscode: !envPass || envPass === "shree2026",
  };
}

async function readStoreUnsafe(): Promise<StoreState> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    const hasSecret =
      typeof parsed.sessionSecret === "string" &&
      parsed.sessionSecret.length >= 32;
    const hasVer =
      typeof parsed.tokenVersion === "number" &&
      Number.isInteger(parsed.tokenVersion) &&
      parsed.tokenVersion >= 1;

    const initial = getInitialStore();
    const state: StoreState = {
      models: Array.isArray(parsed.models) ? parsed.models : initial.models,
      offer: parsed.offer ? parsed.offer : initial.offer,
      adminPassHash: parsed.adminPassHash || initial.adminPassHash,
      sessionSecret: hasSecret
        ? (parsed.sessionSecret as string)
        : initial.sessionSecret,
      tokenVersion: hasVer ? (parsed.tokenVersion as number) : 1,
      mustChangePasscode:
        typeof parsed.mustChangePasscode === "boolean"
          ? parsed.mustChangePasscode
          : verifyPasscode("shree2026", parsed.adminPassHash || initial.adminPassHash),
    };

    if (!hasSecret || !hasVer || typeof parsed.mustChangePasscode !== "boolean") {
      await writeAtomicJson(STORE_PATH, state);
    }
    return state;
  } catch {
    const initial = getInitialStore();
    await writeAtomicJson(STORE_PATH, initial);
    return initial;
  }
}

export async function readStore(): Promise<StoreState> {
  return withFileLock(() => readStoreUnsafe());
}

export async function writeStore(state: StoreState): Promise<void> {
  return withFileLock(() => writeAtomicJson(STORE_PATH, state));
}

export async function updateStore(
  mutator: (current: StoreState) => StoreState | Promise<StoreState>
): Promise<StoreState> {
  return withFileLock(async () => {
    const current = await readStoreUnsafe();
    const updated = await mutator(current);
    await writeAtomicJson(STORE_PATH, updated);
    return updated;
  });
}

async function readEnquiriesUnsafe(): Promise<EnquiryRecord[]> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(ENQUIRIES_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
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
    await writeAtomicJson(ENQUIRIES_PATH, next);
    return next;
  });
}

export async function deleteEnquiry(id: string): Promise<EnquiryRecord[]> {
  return withFileLock(async () => {
    const list = await readEnquiriesUnsafe();
    const next = list.filter((item) => item.id !== id);
    await writeAtomicJson(ENQUIRIES_PATH, next);
    return next;
  });
}

async function readAuditLogsUnsafe(): Promise<AuditLogEntry[]> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(AUDIT_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function readAuditLogs(): Promise<AuditLogEntry[]> {
  return withFileLock(() => readAuditLogsUnsafe());
}

export async function appendAuditLog(
  action: string,
  ip: string,
  detail: string
): Promise<void> {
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
    await writeAtomicJson(AUDIT_PATH, next);
  });
}
