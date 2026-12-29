import type { Metadata } from "next";
import PageIntro from "@/components/layout/PageIntro";
import PlayHero from "@/components/play/PlayHero";
import StudioIndex from "@/components/studio/StudioIndex";
import StudioSlate from "@/components/studio/StudioSlate";
import { localePath } from "@/i18n/config";
import { pageMetadata } from "@/i18n/metadata";
import { dictionaryFor, fill, getLocale } from "@/i18n/server";
import { getCategories, getPublishedCreative, requireProfile } from "@/server/dal/public";
import "@/styles/play.css";
import "@/styles/studio.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = dictionaryFor(locale).meta;
  return pageMetadata(locale, "/studio", { title: t.studioTitle, description: t.studioDescription });
}

export default async function StudioPage() {
  const locale = await getLocale();
  const t = dictionaryFor(locale).studio;
  const [profile, items, categories] = await Promise.all([
    requireProfile(locale),
    getPublishedCreative(locale),
    getCategories("studio", locale),
  ]);

  // Covers (or video poster frames) of published work for the 3D orbit.
  const cards = items
    .map((item) => {
      const m = item.cover ?? item.video;
      const url = m?.kind === "video" ? m.posterUrl : m?.url;
      if (!m || !url) return null;
      const fallback = item.aspect === "portrait" ? [9, 16] : item.aspect === "square" ? [1, 1] : [16, 9];
      return {
        url,
        width: m.width ?? fallback[0],
        height: m.height ?? fallback[1],
        href: localePath(locale, `/studio/${item.slug}`),
        label: item.title,
      };
    })
    .filter((c): c is NonNullable<typeof c> => c !== null)
    .slice(0, 12);

  return (
    <div className="screen screen-grain studio-page">
      <PageIntro
        index="02"
        kicker={
          <>
            <span className="status-dot" data-state="rec" aria-hidden="true" />
            {t.rec}
          </>
        }
        title={profile.studioBrand}
        lede={fill(t.intro, { name: profile.displayName })}
      />
      {categories.length > 0 && (
        <div className="wrap">
          <ul className="studio-band-cats studio-intro-cats" aria-label={t.disciplines}>
            {categories.map((c, i) => (
              <li key={c.id}>
                <span className="accent">{String(i + 1).padStart(2, "0")}</span> {c.name}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="wrap stage-wrap">
        <PlayHero
          className="screen"
          scene={
            cards.length >= 3
              ? { type: "orbit", cards }
              : { type: "toybox", words: ["REEL"], props: ["camera", "clapper", "reel", "play"] }
          }
          fallbackWord="REEL"
        />
      </div>

      <section className="wrap studio-work" aria-labelledby="page-title">
        {items.length > 0 ? <StudioIndex items={items} categories={categories} /> : <StudioSlate locale={locale} />}
      </section>
    </div>
  );
}
