import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { isProduction } from "@/lib/config";

/**
 * The sign-in session for the admin configured in the environment. The cookie holds an expiry time
 * and an HMAC of it; nothing about the user is stored. In production the cookie uses the
 * `__Host-` prefix, which browsers only accept with `Secure`, on the root path and without a domain.
 */
const COOKIE_NAME = isProduction ? "__Host-offlineflag-admin" : "offlineflag-local-admin";
const DEFAULT_SESSION_TTL_SECONDS = 60 * 60 * 8;
const REMEMBERED_SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;
const MIN_SECRET_LENGTH = 32;

/**
 * Signs an expiry time. The admin password is part of what is signed, so changing the password
 * (or the secret) signs everyone out, which is the way to end all sessions at once.
 */
function signExpiry(expiry: string) {
  const secret = process.env.OFFLINEFLAG_TEMP_ADMIN_SESSION_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) return null;
  const passwordFingerprint = createHash("sha256")
    .update(process.env.OFFLINEFLAG_TEMP_ADMIN_PASSWORD ?? "")
    .digest("hex")
    .slice(0, 16);

  return createHmac("sha256", secret)
    .update(`local-admin:${expiry}:${passwordFingerprint}`)
    .digest("hex");
}

export async function createTempAdminSession(rememberMe: boolean) {
  const ttlSeconds = rememberMe
    ? REMEMBERED_SESSION_TTL_SECONDS
    : DEFAULT_SESSION_TTL_SECONDS;
  const expiresAt = String(Math.floor(Date.now() / 1000) + ttlSeconds);
  const signature = signExpiry(expiresAt);
  if (!signature) return false;

  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, `${expiresAt}.${signature}`, {
    httpOnly: true,
    maxAge: ttlSeconds,
    path: "/",
    sameSite: "strict",
    secure: isProduction,
  });

  return true;
}

export async function clearTempAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/** Expiry time (ms since epoch) of the valid temporary admin session, or null when there is none. */
export async function getTempAdminSessionExpiry(): Promise<number | null> {
  await connection();
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!value) return null;

  const [expiresAt, signature, extra] = value.split(".");
  if (
    !expiresAt ||
    !/^\d+$/u.test(expiresAt) ||
    !signature ||
    extra !== undefined ||
    !/^[a-f\d]{64}$/u.test(signature)
  ) {
    return null;
  }

  const expirySeconds = Number(expiresAt);
  if (
    !Number.isSafeInteger(expirySeconds) ||
    expirySeconds <= Math.floor(Date.now() / 1000)
  ) {
    return null;
  }

  const expected = signExpiry(expiresAt);
  if (!expected) return null;
  const expectedBuffer = Buffer.from(expected);
  const signatureBuffer = Buffer.from(signature);

  const valid =
    signatureBuffer.length === expectedBuffer.length &&
    timingSafeEqual(signatureBuffer, expectedBuffer);
  return valid ? expirySeconds * 1000 : null;
}

export async function hasTempAdminSession() {
  return (await getTempAdminSessionExpiry()) !== null;
}
