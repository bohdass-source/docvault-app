import "server-only";
import { headers } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { cache } from "react";
import { href, type Locale } from "@/i18n/config";
import { auth } from "@/lib/auth";

/** Reads the session from the request cookies. Deduplicated per render. */
export const getSession = cache(async () => {
  // A session is always request time. Saying so up front keeps Next.js
  // from treating the clock reads inside the auth library (expiry checks)
  // as part of a prerender.
  await connection();
  return auth.api.getSession({ headers: await headers() });
});

/**
 * The authorization check. Call it at the top of every protected page and
 * inside every Server Action: a hidden button is not a permission system.
 * Redirects to sign-in when there is no session.
 */
export async function requireUser(locale?: Locale) {
  const session = await getSession();
  if (!session) {
    // Without a locale the proxy picks the visitor's language.
    redirect(locale ? href(locale, "/sign-in") : "/sign-in");
  }
  return session.user;
}
