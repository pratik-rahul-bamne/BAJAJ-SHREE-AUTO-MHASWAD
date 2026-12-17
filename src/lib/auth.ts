import crypto from "crypto";
import { cookies } from "next/headers";
import { readStore } from "@/lib/store";

export const ADMIN_COOKIE_NAME = "shree_admin_session";

export async function getSessionSecret(): Promise<string> {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  const store = await readStore();
  return store.sessionSecret;
}

export async function createAdminToken(tokenVersion: number): Promise<string> {
  const secret = await getSessionSecret();
  const payload = JSON.stringify({
    role: "admin",
    ver: tokenVersion,
    exp: Date.now() + 1000 * 60 * 60 * 24,
  });
  const encoded = Buffer.from(payload).toString("base64url");
  const sig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export async function verifyAdminToken(
  token: string | undefined
): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;

  const store = await readStore();
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  const secret =
    envSecret && envSecret.length >= 16 ? envSecret : store.sessionSecret;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as { role?: string; ver?: number; exp?: number };
    return (
      parsed.role === "admin" &&
      parsed.ver === store.tokenVersion &&
      typeof parsed.exp === "number" &&
      parsed.exp > Date.now()
    );
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export function isHttpsRequest(request: Request): boolean {
  return (
    request.headers.get("x-forwarded-proto") === "https" ||
    request.url.startsWith("https://")
  );
}
