"use client";

import { createContext, useContext } from "react";
import { localePath, type Locale } from "./config";
import type { Dictionary } from "./dictionaries/en";

type I18n = { locale: Locale; dict: Dictionary };

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ locale, dict, children }: I18n & { children: React.ReactNode }) {
  return <I18nContext.Provider value={{ locale, dict }}>{children}</I18nContext.Provider>;
}

/** Locale + dictionary + a link helper for client components. */
export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return { ...ctx, href: (path: string) => localePath(ctx.locale, path) };
}
