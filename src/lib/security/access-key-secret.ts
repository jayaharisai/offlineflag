import { createHash, randomBytes } from "node:crypto";

/** Creates a new access key. Only the hash and a short prefix are ever stored. */
export function generateAccessKey() {
  const key = `ofk_${randomBytes(32).toString("base64url")}`;
  return { key, prefix: key.slice(0, 8), hash: hashAccessKey(key) };
}

/** Keys are long random values, so a plain SHA-256 is enough to check them later. */
export function hashAccessKey(key: string) {
  return createHash("sha256").update(key).digest("hex");
}
