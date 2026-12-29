"use client";

import { usePathname } from "next/navigation";
import { useI18n } from "@/i18n/client";
import { stripLocale } from "@/i18n/config";

/**
 * EN / FR toggle. A plain link (full navigation) so the proxy can remember
 * the choice in the `lang` cookie. English goes through /en/..., which the
 * proxy redirects to the clean URL.
 */
export default function LanguageSwitch({ className = "" }: { className?: string }) {
  const { locale, dict } = useI18n();
  const path = stripLocale(usePathname());
  const target = locale === "en" ? "fr" : "en";
  const href = `/${target}${path === "/" ? "" : path}`;

  return (
    <a
      className={`lang-switch ${className}`}
      href={href}
      hrefLang={target}
      lang={target}
      aria-label={target === "fr" ? "Lire en français" : "Read in English"}
      title={target === "fr" ? "Français" : "English"}
    >
      <span aria-hidden="true" data-active={locale === "en"}>
        EN
      </span>
      <span aria-hidden="true" className="lang-switch-sep">
        /
      </span>
      <span aria-hidden="true" data-active={locale === "fr"}>
        FR
      </span>
      <span className="sr-only">{dict.nav.language}</span>
    </a>
  );
}
