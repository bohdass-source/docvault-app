import { NextResponse, type NextRequest } from "next/server";
import { hasLocale, localeCookie, locales, matchLocale } from "@/i18n/config";

/**
 * Every page lives under /en or /de. A request without a locale prefix is
 * redirected to the visitor's remembered choice, or to the best match for
 * their browser language.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasPrefix = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasPrefix) return;

  const remembered = request.cookies.get(localeCookie)?.value;
  const locale = hasLocale(remembered)
    ? remembered
    : matchLocale(request.headers.get("accept-language"));

  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip API routes, Next internals and anything that looks like a file.
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
