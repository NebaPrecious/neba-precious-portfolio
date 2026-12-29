import type { Metadata } from "next";
import PageIntro from "@/components/layout/PageIntro";
import PlayHero from "@/components/play/PlayHero";
import WorkIndex from "@/components/work/WorkIndex";
import { localePath } from "@/i18n/config";
import { pageMetadata } from "@/i18n/metadata";
import { dictionaryFor, getLocale } from "@/i18n/server";
import { getCategories, getPublishedProjects, requireProfile } from "@/server/dal/public";
import "@/styles/play.css";
import "@/styles/work.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = dictionaryFor(locale).meta;
  return pageMetadata(locale, "/work", { title: t.workTitle, description: t.workDescription });
}

export default async function WorkPage() {
  const locale = await getLocale();
  const t = dictionaryFor(locale).work;
  const [profile, projects, categories] = await Promise.all([
    requireProfile(locale),
    getPublishedProjects(locale),
    getCategories("dev", locale),
  ]);

  // Real screenshots for the 3D devices: up to two per project, five in total.
  const screens = projects
    .flatMap((p) =>
      (p.gallery.length ? p.gallery : p.cover ? [p.cover] : [])
        .filter((m) => m.kind === "image" && m.width && m.height)
        .slice(0, 2)
        .map((m) => ({
          url: m.url,
          width: m.width!,
          height: m.height!,
          href: localePath(locale, `/work/${p.slug}`),
          label: p.name,
        })),
    )
    .slice(0, 5);

  return (
    <>
      <PageIntro index="01" kicker={t.label} title={profile.devBrand} lede={t.intro} />

      <div className="wrap stage-wrap">
        <PlayHero
          scene={
            screens.length > 0
              ? { type: "devices", screens }
              : { type: "toybox", words: ["CODE"], props: ["brackets", "brackets", "marbles"] }
          }
          fallbackWord="CODE"
        />
      </div>

      <section className="section work-section" aria-labelledby="page-title">
        <div className="wrap">
          {projects.length > 0 ? (
            <WorkIndex projects={projects} categories={categories} />
          ) : (
            <div className="empty-state">
              <h2>{t.emptyTitle}</h2>
              <p>{t.emptyText}</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
