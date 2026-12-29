/** Supported languages. English is served without a prefix (/work), French under /fr (/fr/work). */
export const locales = ["en", "fr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "lang";

export function hasLocale(value: string | undefined | null): value is Locale {
  return locales.includes(value as Locale);
}

/** "/work" → "/work" (en) or "/fr/work" (fr). Accepts "/" and paths with #hash or ?query. */
export function localePath(locale: Locale, path: string) {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === defaultLocale) return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** Strip a locale prefix from a browser pathname: "/fr/work" → "/work". */
export function stripLocale(pathname: string) {
  const m = pathname.match(/^\/(en|fr)(?=\/|$)/);
  if (!m) return pathname || "/";
  return pathname.slice(m[0].length) || "/";
}

export const ogLocale: Record<Locale, string> = { en: "en_US", fr: "fr_FR" };
export const localeNames: Record<Locale, string> = { en: "English", fr: "Français" };
