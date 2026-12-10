import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "rayo_admin_session";
const SESSION_SECONDS = 60 * 60 * 8;

function signature(expiresAt: string, secret: string) {
  return createHmac("sha256", secret).update(`rayo-admin:${expiresAt}`).digest("hex");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function hasAdminSecret() {
  return Boolean(process.env.RAYO_ADMIN_TOKEN && process.env.RAYO_ADMIN_TOKEN.length >= 32);
}

export function verifyAdminCookieValue(value: string | undefined) {
  const secret = process.env.RAYO_ADMIN_TOKEN;
  if (!secret || !value) return false;
  const [expiresAt, receivedSignature] = value.split(".");
  if (!expiresAt || !receivedSignature || !/^\d+$/.test(expiresAt)) return false;
  if (Number(expiresAt) < Math.floor(Date.now() / 1000)) return false;
  return safeEqual(signature(expiresAt, secret), receivedSignature);
}

export async function isAdminRequest() {
  const cookieStore = await cookies();
  return verifyAdminCookieValue(cookieStore.get(COOKIE_NAME)?.value);
}

export function createAdminSessionValue() {
  const secret = process.env.RAYO_ADMIN_TOKEN;
  if (!secret) throw new Error("RAYO_ADMIN_TOKEN no está configurado.");
  const expiresAt = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  return { value: `${expiresAt}.${signature(expiresAt, secret)}`, maxAge: SESSION_SECONDS };
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;
