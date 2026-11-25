import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { hasLocale, localeCookie, locales, matchLocale } from "@/i18n/config";

const protectedSections = new Set(["vault", "scan", "settings", "stats", "assistant", "notifications"]);

/**
 * Every page lives under /en or /de. A request without a locale prefix is
 * redirected to the visitor's remembered choice, or to the best match for
 * their browser language.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const remembered = request.cookies.get(localeCookie)?.value;

  const prefix = locales.find(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (prefix) {
    // Optimistic gate: no session cookie means a clean 307 before anything
    // renders. This is a convenience, not the permission check. The real
    // check is requireUser() in every protected page and Server Action.
    const section = pathname.split("/")[2];
    if (section && protectedSections.has(section) && !getSessionCookie(request)) {
      const url = request.nextUrl.clone();
      url.pathname = `/${prefix}/sign-in`;
      url.search = "";
      return NextResponse.redirect(url);
    }

    if (remembered === prefix) return;
    // Remember the language of the page being viewed, so links without a
    // prefix (emails, redirects after sign-out) land in the same language.
    const response = NextResponse.next();
    response.cookies.set(localeCookie, prefix, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  }

  const locale = hasLocale(remembered)
    ? remembered
    : matchLocale(request.headers.get("accept-language"));

  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip API routes, Next internals and anything that looks like a file.
  // "apple-icon" is a generated image route with no file extension.
  matcher: ["/((?!api|_next|apple-icon|.*\\..*).*)"],
};
