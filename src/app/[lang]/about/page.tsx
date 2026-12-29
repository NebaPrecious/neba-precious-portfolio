import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
import ExperienceTimeline from "@/components/home/ExperienceTimeline";
import PageIntro from "@/components/layout/PageIntro";
import SectionTitle from "@/components/layout/SectionTitle";
import MediaImage from "@/components/media/MediaImage";
import PlayHero from "@/components/play/PlayHero";
import { localePath } from "@/i18n/config";
import { pageMetadata } from "@/i18n/metadata";
import { dictionaryFor, getLocale } from "@/i18n/server";
import { getExperience, getSkillGroups, requireProfile } from "@/server/dal/public";
import "@/styles/play.css";
import "@/styles/home.css";
import "@/styles/about.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = dictionaryFor(locale).meta;
  return pageMetadata(locale, "/about", { title: t.aboutTitle, description: t.aboutDescription });
}

export default async function AboutPage() {
  const locale = await getLocale();
  const dict = dictionaryFor(locale);
  const t = dict.about;
  const [profile, skillGroups, experience] = await Promise.all([
    requireProfile(locale),
    getSkillGroups(locale),
    getExperience(locale),
  ]);
  const paragraphs = profile.longBio.split(/\n{2,}/).filter(Boolean);

  // Numbered in the order shown, skipping empty sections.
  const order = ["story", "approach", experience.length ? "experience" : null, "details", skillGroups.length ? "skills" : null].filter(
    Boolean,
  ) as string[];
  const number = (id: string) => String(order.indexOf(id) + 1).padStart(2, "0");

  return (
    <>
      <PageIntro
        index="03"
        kicker={t.label}
        title={
          <>
            {t.titleA} <span className="accent">{t.titleB}</span> {t.titleC}
          </>
        }
        lede={profile.shortBio}
      />

      <div className="wrap stage-wrap">
        <PlayHero
          fallbackWord="HELLO"
          scene={{
            type: "lanyard",
            portrait: profile.portrait?.url ?? null,
            name: profile.displayName,
            title: profile.titles.join(" & "),
            lines: [profile.devBrand, profile.studioBrand],
          }}
        />
      </div>

      <section className="section" aria-labelledby="story-title">
        <div className="wrap about-story">
          <div className="about-story-side">
            <SectionTitle id="story-title" index={number("story")} kicker={t.label} title={t.story} />
            {profile.portrait && (
              <Reveal delay={0.1} className="about-portrait">
                <figure className="frame tilt-static">
                  <div className="frame-media" style={{ aspectRatio: "1" }}>
                    <MediaImage
                      media={profile.portrait}
                      fill
                      sizes="(max-width: 900px) 92vw, 30vw"
                      alt={profile.portrait.alt || dict.home.portraitAlt}
                    />
                  </div>
                  <figcaption className="frame-caption">
                    <span>{profile.fullName}</span>
                    <span>{profile.location}</span>
                  </figcaption>
                </figure>
              </Reveal>
            )}
          </div>
          <div className="prose about-prose">
            {paragraphs.map((p, k) => (
              <Reveal key={k} delay={k * 0.05}>
                <p>{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="approach-title">
        <div className="wrap">
          <SectionTitle id="approach-title" index={number("approach")} kicker={t.label} title={t.approach} />
          <div className="about-approach">
            <Reveal className="approach approach-source">
              <p className="eyebrow">{profile.devBrand}</p>
              <h3>{t.engineering}</h3>
              <p>{profile.engineeringApproach}</p>
            </Reveal>
            <Reveal delay={0.08} className="approach approach-reel">
              <p className="eyebrow">{profile.studioBrand}</p>
              <h3>{t.visual}</h3>
              <p>{profile.creativeApproach}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {experience.length > 0 && (
        <section className="section" aria-labelledby="experience-title">
          <div className="wrap about-narrow">
            <SectionTitle id="experience-title" index={number("experience")} kicker={t.label} title={t.experience} />
            <ExperienceTimeline items={experience} locale={locale} />
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="facts-title">
        <div className="wrap">
          <SectionTitle id="facts-title" index={number("details")} kicker={t.label} title={t.details} />
          <dl className="about-facts">
            <div>
              <dt>{t.basedIn}</dt>
              <dd>{profile.location}</dd>
            </div>
            <div>
              <dt>{t.availability}</dt>
              <dd>
                <span className="status-dot" data-state={profile.availability} aria-hidden="true" />
                {dict.aboutAvailability[profile.availability]}
              </dd>
            </div>
            {profile.openTo.length > 0 && (
              <div>
                <dt>{t.openTo}</dt>
                <dd>{profile.openTo.join(" · ")}</dd>
              </div>
            )}
            <div>
              <dt>{t.email}</dt>
              <dd>
                <a className="link-arrow" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
              </dd>
            </div>
          </dl>
          {profile.availabilityNote && <p className="muted about-note">{profile.availabilityNote}</p>}

          <div className="about-actions">
            <Link className="btn btn-accent" href={localePath(locale, "/contact")}>
              {t.getInTouch} <ArrowRight className="arrow-right" size={16} aria-hidden="true" />
            </Link>
            {profile.cv && (
              <a className="btn btn-outline" href="/cv" target="_blank" rel="noopener">
                <Download size={16} aria-hidden="true" /> {t.downloadCv}
              </a>
            )}
          </div>
        </div>
      </section>

      {skillGroups.length > 0 && (
        <section className="section" aria-labelledby="skills-title">
          <div className="wrap">
            <SectionTitle
              id="skills-title"
              index={number("skills")}
              kicker={t.label}
              title={t.skillsTitle}
              lede={t.skillsLede}
            />
            <div className="capabilities">
              {skillGroups.map((group) => (
                <Reveal key={group.category.id} className="capability">
                  <h3>{group.category.name}</h3>
                  <ul className="pill-list">
                    {group.skills.map((s) => (
                      <li key={s.id} className="pill">
                        {s.name}
                        {s.note && <span className="pill-note"> · {s.note}</span>}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
