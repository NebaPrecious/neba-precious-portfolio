import { NextResponse, type NextRequest } from "next/server";

/**
 * Two jobs, before anything renders:
 *
 * 1. Admin gate (optimistic). With no session cookie, /admin/* redirects to
 *    the login page. Every admin page, action and route handler still checks
 *    the session against the database with `requireAdmin()`.
 *
 * 2. Language routing for the public site. English lives at clean URLs
 *    (/work) and is served from the internal /en segment through a rewrite;
 *    French lives at /fr/work. The visitor's choice is remembered in the
 *    `lang` cookie. First-time visitors whose browser prefers French are sent
 *    to /fr; everyone can switch with the language toggle.
 */
const SESSION_COOKIES = ["__Host-np_session", "np_session"];
const LANG_COOKIE = "lang";
const ONE_YEAR = 60 * 60 * 24 * 365;
/** Files generated under [lang] (favicons, social card). Never redirected. */
const METADATA_ROUTE = /\/(icon|apple-icon|opengraph-image)(\/|$|\?)/;

function adminGate(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/admin/login")) return NextResponse.next();
  const hasCookie = SESSION_COOKIES.some((name) => request.cookies.has(name));
  if (hasCookie) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = "/admin/login";
  url.search = "";
  return NextResponse.redirect(url);
}

function remember(response: NextResponse, lang: "en" | "fr") {
  response.cookies.set(LANG_COOKIE, lang, { path: "/", maxAge: ONE_YEAR, sameSite: "lax" });
  return response;
}

function prefersFrench(request: NextRequest) {
  const header = request.headers.get("accept-language");
  if (!header) return false;
  // The first listed language is the browser's preferred one.
  const first = header.split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("fr");
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) return adminGate(request);

  // French: served as is.
  if (pathname === "/fr" || pathname.startsWith("/fr/")) {
    const response = NextResponse.next();
    if (request.cookies.get(LANG_COOKIE)?.value !== "fr" && !METADATA_ROUTE.test(pathname)) {
      remember(response, "fr");
    }
    return response;
  }

  // /en/* is internal. Visiting it (the language toggle links there) means
  // "switch to English": remember it and go to the clean URL.
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    if (METADATA_ROUTE.test(pathname)) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return remember(NextResponse.redirect(url), "en");
  }

  // Unprefixed path: English, unless the visitor chose (or prefers) French.
  const saved = request.cookies.get(LANG_COOKIE)?.value;
  const isPageRequest = request.method === "GET" && !METADATA_ROUTE.test(pathname);
  if (isPageRequest && (saved === "fr" || (!saved && prefersFrench(request)))) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/fr" : `/fr${pathname}`;
    return NextResponse.redirect(url);
  }

  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? "/en" : `/en${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Everything except Next internals, API routes, the CV redirect, SEO files
  // and static files (anything with an extension).
  matcher: ["/((?!_next|__next|api|cv|robots\\.txt|sitemap\\.xml|.*\\..*).*)"],
};
