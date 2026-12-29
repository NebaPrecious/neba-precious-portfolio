import en, { type Dictionary } from "./en";
import fr from "./fr";
import type { Locale } from "../config";

const dictionaries: Record<Locale, Dictionary> = { en, fr };

/** Interface text for a locale. Safe in server and client components. */
export function dictionaryFor(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** "{name} text" → "Neba text". */
export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));
}

export type { Dictionary };
