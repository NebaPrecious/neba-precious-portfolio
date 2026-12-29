import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { getDb, schema } from "@/server/db";
import { toCategory, toMedia } from "./mappers";
import type { Locale } from "@/i18n/config";
import type {
  CategoryDTO,
  CreativeDTO,
  ExperienceDTO,
  ProfileDTO,
  ProjectDTO,
  ServiceDTO,
  SkillGroupDTO,
} from "@/lib/types";

/** Cache tags. Admin mutations call `updateTag()` with these. */
export const TAGS = {
  profile: "profile",
  projects: "projects",
  creative: "creative",
  skills: "skills",
  categories: "categories",
  experience: "experience",
  services: "services",
} as const;

/** French text when present, English otherwise (content is authored in English first). */
function pick(locale: Locale, en: string, fr: string | null | undefined): string {
  return locale === "fr" && fr && fr.trim() ? fr : en;
}

function pickList(locale: Locale, en: string[], fr: string[] | null | undefined): string[] {
  return locale === "fr" && fr && fr.length ? fr : en;
}

/* -------------------------------------------------------------------------- */

export async function getProfile(locale: Locale = "en"): Promise<ProfileDTO | null> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.profile);

  const row = await getDb().query.profile.findFirst({
    with: { portrait: true, cv: true },
  });
  if (!row) return null;

  return {
    displayName: row.displayName,
    fullName: row.fullName,
    devBrand: row.devBrand,
    studioBrand: row.studioBrand,
    titles: pickList(locale, row.titles, row.titlesFr),
    heroIntro: pick(locale, row.heroIntro, row.heroIntroFr),
    shortBio: pick(locale, row.shortBio, row.shortBioFr),
    longBio: pick(locale, row.longBio, row.longBioFr),
    engineeringApproach: pick(locale, row.engineeringApproach, row.engineeringApproachFr),
    creativeApproach: pick(locale, row.creativeApproach, row.creativeApproachFr),
    openTo: pickList(locale, row.openTo, row.openToFr),
    location: row.location,
    email: row.email,
    availability: row.availability,
    availabilityNote: pick(locale, row.availabilityNote, row.availabilityNoteFr),
    socials: row.socials,
    portrait: toMedia(row.portrait),
    cv: toMedia(row.cv),
  };
}

/** Throws if the profile row is missing — the seed or admin must create it. */
export async function requireProfile(locale: Locale = "en"): Promise<ProfileDTO> {
  const profile = await getProfile(locale);
  if (!profile) {
    throw new Error("Profile is missing. Run `npm run db:seed`.");
  }
  return profile;
}

/* -------------------------------------------------------------------------- */

type ProjectRow = Awaited<ReturnType<typeof findProjects>>[number];

function findProjects() {
  return getDb().query.projects.findMany({
    where: eq(schema.projects.status, "published"),
    orderBy: [asc(schema.projects.sortOrder), asc(schema.projects.createdAt)],
    with: {
      category: true,
      cover: true,
      video: true,
      technologies: { orderBy: (t, o) => [o.asc(t.sortOrder)] },
      gallery: { orderBy: (t, o) => [o.asc(t.sortOrder)], with: { media: true } },
    },
  });
}

function toProject(row: ProjectRow, locale: Locale): ProjectDTO {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    summary: pick(locale, row.summary, row.summaryFr),
    body: pick(locale, row.body, row.bodyFr),
    stage: pick(locale, row.stage, row.stageFr),
    role: pick(locale, row.role, row.roleFr),
    confidentialityNote: pick(locale, row.confidentialityNote, row.confidentialityNoteFr),
    category: toCategory(row.category, locale),
    cover: toMedia(row.cover),
    video: toMedia(row.video),
    gallery: row.gallery.map((g) => toMedia(g.media)).filter((m) => m !== null),
    technologies: row.technologies.map((t) => t.name),
    repoUrl: row.repoUrl,
    demoUrl: row.demoUrl,
    // A repo link is only shown when the project is explicitly public.
    codeAccess: row.codeAccess,
    year: row.year,
    featured: row.featured,
    isSample: row.isSample,
  };
}

export async function getPublishedProjects(locale: Locale = "en"): Promise<ProjectDTO[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.projects);

  const rows = await findProjects();
  return rows.map((row) => toProject(row, locale));
}

export async function getProjectBySlug(slug: string, locale: Locale = "en"): Promise<ProjectDTO | null> {
  const all = await getPublishedProjects(locale);
  return all.find((p) => p.slug === slug) ?? null;
}

/* -------------------------------------------------------------------------- */

type CreativeRow = Awaited<ReturnType<typeof findCreative>>[number];

function findCreative() {
  return getDb().query.creativeProjects.findMany({
    where: eq(schema.creativeProjects.status, "published"),
    orderBy: [asc(schema.creativeProjects.sortOrder), asc(schema.creativeProjects.createdAt)],
    with: { category: true, cover: true, video: true },
  });
}

function toCreative(row: CreativeRow, locale: Locale): CreativeDTO {
  return {
    id: row.id,
    slug: row.slug,
    title: pick(locale, row.title, row.titleFr),
    summary: pick(locale, row.summary, row.summaryFr),
    body: pick(locale, row.body, row.bodyFr),
    category: toCategory(row.category, locale),
    cover: toMedia(row.cover),
    video: toMedia(row.video),
    externalUrl: row.externalUrl,
    aspect: row.aspect,
    tools: row.tools,
    year: row.year,
    featured: row.featured,
    isSample: row.isSample,
  };
}

export async function getPublishedCreative(locale: Locale = "en"): Promise<CreativeDTO[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.creative);

  const rows = await findCreative();
  return rows.map((row) => toCreative(row, locale));
}

export async function getCreativeBySlug(slug: string, locale: Locale = "en"): Promise<CreativeDTO | null> {
  const all = await getPublishedCreative(locale);
  return all.find((c) => c.slug === slug) ?? null;
}

/* -------------------------------------------------------------------------- */

export async function getCategories(
  scope: "dev" | "studio" | "skill",
  locale: Locale = "en",
): Promise<CategoryDTO[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.categories);

  const rows = await getDb()
    .select()
    .from(schema.categories)
    .where(eq(schema.categories.scope, scope))
    .orderBy(asc(schema.categories.sortOrder), asc(schema.categories.name));
  return rows.map((r) => ({ id: r.id, name: pick(locale, r.name, r.nameFr), slug: r.slug }));
}

export async function getSkillGroups(locale: Locale = "en"): Promise<SkillGroupDTO[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.skills, TAGS.categories);

  const rows = await getDb()
    .select({ skill: schema.skills, category: schema.categories })
    .from(schema.skills)
    .innerJoin(schema.categories, eq(schema.skills.categoryId, schema.categories.id))
    .where(and(eq(schema.skills.visible, true), eq(schema.categories.scope, "skill")))
    .orderBy(asc(schema.categories.sortOrder), asc(schema.skills.sortOrder));

  const groups = new Map<string, SkillGroupDTO>();
  for (const { skill, category } of rows) {
    let group = groups.get(category.id);
    if (!group) {
      group = {
        category: { id: category.id, name: pick(locale, category.name, category.nameFr), slug: category.slug },
        skills: [],
      };
      groups.set(category.id, group);
    }
    group.skills.push({ id: skill.id, name: skill.name, note: pick(locale, skill.note, skill.noteFr) });
  }
  return [...groups.values()];
}

/* -------------------------------------------------------------------------- */

export async function getExperience(locale: Locale = "en"): Promise<ExperienceDTO[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.experience);

  const rows = await getDb()
    .select()
    .from(schema.experiences)
    .where(eq(schema.experiences.visible, true))
    .orderBy(asc(schema.experiences.sortOrder), asc(schema.experiences.createdAt));

  return rows.map((r) => ({
    id: r.id,
    kind: r.kind,
    role: pick(locale, r.role, r.roleFr),
    organization: r.organization,
    location: r.location,
    start: r.start,
    end: r.end,
    description: pick(locale, r.description, r.descriptionFr),
    url: r.url,
  }));
}

export async function getServices(locale: Locale = "en"): Promise<ServiceDTO[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.services);

  const rows = await getDb()
    .select()
    .from(schema.services)
    .where(eq(schema.services.visible, true))
    .orderBy(asc(schema.services.sortOrder), asc(schema.services.createdAt));

  return rows.map((r) => ({
    id: r.id,
    icon: r.icon,
    title: pick(locale, r.title, r.titleFr),
    description: pick(locale, r.description, r.descriptionFr),
    enquiryType: r.enquiryType,
  }));
}
