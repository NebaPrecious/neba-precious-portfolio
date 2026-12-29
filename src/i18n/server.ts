import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "./config";
import { dictionaryFor } from "./dictionaries";

export { dictionaryFor, fill } from "./dictionaries";

/** Current locale from the root `[lang]` segment (server components only). */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!hasLocale(value)) notFound();
  return value;
}

export async function getDictionary() {
  return dictionaryFor(await getLocale());
}
