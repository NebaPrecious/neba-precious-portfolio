import type { MetadataRoute } from "next";
import { localePath, locales } from "@/i18n/config";
import { siteUrl } from "@/lib/site";
import { getPublishedCreative, getPublishedProjects } from "@/server/dal/public";

type Entry = MetadataRoute.Sitemap[number];

/** One entry per language, each listing its alternate. */
function both(path: string, changeFrequency: Entry["changeFrequency"], priority: number): Entry[] {
  const languages = Object.fromEntries(locales.map((l) => [l, `${siteUrl}${localePath(l, path)}`]));
  return locales.map((locale) => ({
    url: `${siteUrl}${localePath(locale, path)}`,
    changeFrequency,
    priority: locale === "en" ? priority : Math.max(0.1, priority - 0.1),
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, creative] = await Promise.all([getPublishedProjects(), getPublishedCreative()]);

  return [
    ...both("/", "monthly", 1),
    ...both("/work", "monthly", 0.9),
    ...both("/studio", "weekly", 0.9),
    ...both("/about", "yearly", 0.7),
    ...both("/contact", "yearly", 0.6),
    ...projects.flatMap((p) => both(`/work/${p.slug}`, "monthly", 0.7)),
    ...creative.flatMap((c) => both(`/studio/${c.slug}`, "monthly", 0.7)),
  ];
}
