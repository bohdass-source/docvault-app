import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { env } from "@/lib/env";

/**
 * Encryption at rest for uploaded files.
 *
 * AES-256-GCM with a fresh random IV per file. The stored blob is
 * iv (12 bytes) + auth tag (16 bytes) + ciphertext, so a single column
 * carries everything needed to decrypt and to detect tampering.
 *
 * What this protects: a copy of the database (backup, leak, a curious
 * look at the table) shows only ciphertext. What it does not: the key
 * lives in the server's environment, so the running service can read
 * the files. That is what makes password reset by email possible, and
 * it is stated plainly in the privacy notice.
 */

const key = Buffer.from(env.FILE_ENCRYPTION_KEY, "base64");
const IV_BYTES = 12;
const TAG_BYTES = 16;

export function encryptFile(plain: Uint8Array): Uint8Array<ArrayBuffer> {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const body = Buffer.concat([cipher.update(plain), cipher.final()]);
  return new Uint8Array(Buffer.concat([iv, cipher.getAuthTag(), body]));
}

export function decryptFile(stored: Uint8Array): Buffer {
  const blob = Buffer.from(stored);
  const iv = blob.subarray(0, IV_BYTES);
  const tag = blob.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
  const body = blob.subarray(IV_BYTES + TAG_BYTES);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(body), decipher.final()]);
}
