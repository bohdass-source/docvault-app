import "server-only";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { db } from "@/lib/db";

/**
 * Fixed-window attempt counter, shared by every server instance through
 * Postgres. One statement both counts and decides, so two requests at the
 * same moment cannot both slip under the limit.
 *
 * Returns true while the caller is within `limit` attempts per `windowSeconds`.
 */
export async function withinLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const now = BigInt(Date.now());
  const windowStart = now - BigInt(windowSeconds * 1000);
  const rows = await db.$queryRaw<Array<{ count: number }>>`
    INSERT INTO rate_limit (id, key, count, "lastRequest")
    VALUES (${randomUUID()}, ${`action:${key}`}, 1, ${now})
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN rate_limit."lastRequest" < ${windowStart} THEN 1 ELSE rate_limit.count + 1 END,
      "lastRequest" = CASE WHEN rate_limit."lastRequest" < ${windowStart} THEN ${now} ELSE rate_limit."lastRequest" END
    RETURNING count`;
  return (rows[0]?.count ?? 1) <= limit;
}

/**
 * The caller's address. On Vercel the platform sets x-forwarded-for itself,
 * so the first entry is the real client and cannot be forged.
 */
export async function clientIp(): Promise<string> {
  const list = await headers();
  return list.get("x-forwarded-for")?.split(",")[0]?.trim() || list.get("x-real-ip") || "unknown";
}

/** Per-attempt limits. Generous for people, tight for scripts. */
export const LIMITS = {
  signInPerIp: [20, 10 * 60],
  signInPerEmail: [8, 15 * 60],
  signUpPerIp: [5, 60 * 60],
  resetPerIp: [10, 60 * 60],
  resetPerEmail: [3, 60 * 60],
  passwordCheckPerUser: [5, 15 * 60],
  assistantPerUser: [40, 60 * 60],
} as const satisfies Record<string, readonly [number, number]>;
