import { createHash, timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";
import { sendDueReminders } from "@/lib/reminder-job";

/**
 * Daily reminder run, triggered by the Vercel cron in vercel.json.
 * Vercel sends "Authorization: Bearer $CRON_SECRET" on its own.
 *
 * Fails closed: with no secret configured there is nothing a caller
 * could present, so every request is rejected.
 */
function authorized(request: Request): boolean {
  const secret = env.CRON_SECRET;
  if (!secret) return false;

  const header = request.headers.get("authorization") ?? "";
  // Hash both sides so the comparison is constant time for any length.
  const given = createHash("sha256").update(header).digest();
  const expected = createHash("sha256").update(`Bearer ${secret}`).digest();
  return timingSafeEqual(given, expected);
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await sendDueReminders();
  return Response.json(result);
}
