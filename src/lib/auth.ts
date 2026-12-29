import crypto from "node:crypto";
import { cookies } from "next/headers";

const USER_COOKIE = "tl_session";
const ADMIN_COOKIE = "tl_admin";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const ADMIN_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    "skill-toan-le-ai-dev-secret-change-in-production"
  );
}

export function getAdminUsername(): string {
  return process.env.ADMIN_USERNAME || "huytoan85";
}

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "Duyanh1401$";
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

interface TokenPayload {
  sub: string;
  role: "user" | "admin";
  exp: number;
}

function signToken(payload: TokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(token: string | undefined): TokenPayload | null {
  if (!token) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as TokenPayload;
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function isSecureCookie(): boolean {
  return (
    process.env.VERCEL === "1" ||
    Boolean(process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"))
  );
}

export async function setUserSessionCookie(email: string): Promise<void> {
  const token = signToken({
    sub: email.trim().toLowerCase(),
    role: "user",
    exp: Date.now() + SESSION_MAX_AGE * 1000,
  });
  const jar = await cookies();
  jar.set(USER_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
    secure: isSecureCookie(),
  });
}

export async function clearUserSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(USER_COOKIE);
}

export async function getSessionEmail(): Promise<string | null> {
  const jar = await cookies();
  const token = jar.get(USER_COOKIE)?.value;
  const payload = verifyToken(token);
  if (!payload || payload.role !== "user") return null;
  return payload.sub;
}

export async function setAdminSessionCookie(): Promise<void> {
  const token = signToken({
    sub: "admin",
    role: "admin",
    exp: Date.now() + ADMIN_MAX_AGE * 1000,
  });
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_MAX_AGE,
    secure: isSecureCookie(),
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(ADMIN_COOKIE);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  const payload = verifyToken(token);
  return Boolean(payload && payload.role === "admin");
}
