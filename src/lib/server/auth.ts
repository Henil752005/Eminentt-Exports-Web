import "server-only";

import { createHmac, randomBytes, timingSafeEqual, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";

const scrypt = promisify(scryptCallback);
export const ADMIN_COOKIE = "eminentt_admin_session";
const SESSION_SECONDS = 8 * 60 * 60;

export function getAdminConfiguration() {
  return {
    email: process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "",
    passwordHash: process.env.ADMIN_PASSWORD_HASH ?? "",
    sessionSecret: process.env.SESSION_SECRET ?? "",
  };
}

export function adminIsConfigured() {
  const config = getAdminConfiguration();
  return Boolean(config.email && config.passwordHash.includes(":") && config.sessionSecret.length >= 32);
}

export async function verifyAdminPassword(password: string) {
  const { passwordHash } = getAdminConfiguration();
  const [salt, expectedHex] = passwordHash.split(":");
  if (!salt || !expectedHex || !/^[a-f\d]{64}$/i.test(expectedHex)) return false;
  const actual = await scrypt(password, salt, 32) as Buffer;
  const expected = Buffer.from(expectedHex, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function sign(value: string) {
  return createHmac("sha256", getAdminConfiguration().sessionSecret).update(value).digest("base64url");
}

export function createAdminSession(email: string) {
  const payload = Buffer.from(JSON.stringify({ email, expires: Date.now() + SESSION_SECONDS * 1000, nonce: randomBytes(12).toString("hex") })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function validateAdminSession(token: string | undefined) {
  if (!token || !adminIsConfigured()) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { email?: string; expires?: number };
    return data.email === getAdminConfiguration().email && typeof data.expires === "number" && data.expires > Date.now();
  } catch { return false; }
}

export async function isAdminRequest(request?: Request) {
  const token = request ? request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${ADMIN_COOKIE}=`))?.slice(ADMIN_COOKIE.length + 1) : (await cookies()).get(ADMIN_COOKIE)?.value;
  return validateAdminSession(token ? decodeURIComponent(token) : undefined);
}

export function originIsValid(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: SESSION_SECONDS,
};
