import type { Metadata } from "next";
import { localePath, ogLocale, type Locale } from "./config";

/** Canonical + hreflang links for a page that exists in both languages. */
export function localeAlternates(locale: Locale, path: string): Metadata["alternates"] {
  return {
    canonical: localePath(locale, path),
    languages: {
      en: localePath("en", path),
      fr: localePath("fr", path),
      "x-default": localePath("en", path),
    },
  };
}

/** Title/description + alternates + Open Graph for a public page. */
export function pageMetadata(
  locale: Locale,
  path: string,
  { title, description }: { title?: string; description: string },
): Metadata {
  return {
    ...(title ? { title } : {}),
    description,
    alternates: localeAlternates(locale, path),
    openGraph: {
      ...(title ? { title } : {}),
      description,
      url: localePath(locale, path),
      locale: ogLocale[locale],
    },
  };
}
