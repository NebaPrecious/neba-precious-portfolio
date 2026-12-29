import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
import ExperienceTimeline from "@/components/home/ExperienceTimeline";
import HomeHero from "@/components/home/HomeHero";
import ProjectCard from "@/components/home/ProjectCard";
import ScrollSpyNav from "@/components/home/ScrollSpyNav";
import ServicesGrid from "@/components/home/ServicesGrid";
import StudioBand from "@/components/home/StudioBand";
import SectionTitle from "@/components/layout/SectionTitle";
import SocialIcons from "@/components/site/SocialIcons";
import { localePath } from "@/i18n/config";
import { pageMetadata } from "@/i18n/metadata";
import { dictionaryFor, getLocale } from "@/i18n/server";
import {
  getCategories,
  getExperience,
  getPublishedCreative,
  getPublishedProjects,
  getServices,
  getSkillGroups,
  requireProfile,
} from "@/server/dal/public";
import "@/styles/home.css";
import "@/styles/studio.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageMetadata(locale, "/", { description: dictionaryFor(locale).meta.siteDescription });
}

export default async function HomePage() {
  const locale = await getLocale();
  const dict = dictionaryFor(locale);
  const t = dict.home;
  const href = (path: string) => localePath(locale, path);

  const [profile, projects, creative, studioCategories, skillGroups, experience, services] = await Promise.all([
    requireProfile(locale),
    getPublishedProjects(locale),
    getPublishedCreative(locale),
    getCategories("studio", locale),
    getSkillGroups(locale),
    getExperience(locale),
    getServices(locale),
  ]);

  const paragraphs = profile.longBio.split(/\n{2,}/).filter(Boolean);
  const featured = (projects.some((p) => p.featured) ? projects.filter((p) => p.featured) : projects).slice(0, 4);

  // Sections appear only when they have content; numbering follows what is shown.
  const sections = [
    { id: "about", label: t.about, show: true },
    { id: "experience", label: t.experience, show: experience.length > 0 },
    { id: "work", label: t.work, show: featured.length > 0 },
    { id: "services", label: t.services, show: services.length > 0 },
    { id: "toolkit", label: t.toolkit, show: skillGroups.length > 0 },
  ].filter((s) => s.show);
  const number = (id: string) => String(sections.findIndex((s) => s.id === id) + 1).padStart(2, "0");

  return (
    <>
      <HomeHero
        profile={profile}
        text={{ availability: dict.availability, portraitAlt: t.portraitAlt }}
        workHref={href("/work")}
        studioHref={href("/studio")}
      />

      <div className="wrap split">
        <aside className="split-aside">
          <div>
            <p className="split-title">{profile.titles.join(" & ")}</p>
            <p className="split-tagline">{profile.shortBio}</p>
          </div>
          <ScrollSpyNav
            label={t.onThisPage}
            items={[...sections.map((s) => ({ id: s.id, label: s.label })), { id: "studio", label: t.studio }]}
          />
          <SocialIcons socials={profile.socials} email={profile.email} />
        </aside>

        <div className="split-main">
          <section id="about" className="split-section" aria-labelledby="about-title">
            <SectionTitle id="about-title" index={number("about")} kicker={t.about} title={t.aboutTitle} />
            <div className="split-prose">
              {paragraphs.map((p, i) => (
                <Reveal key={i} delay={i * 0.05}>
                  <p>{p}</p>
                </Reveal>
              ))}
              {(profile.engineeringApproach || profile.creativeApproach) && (
                <Reveal>
                  <p>
                    {profile.engineeringApproach && (
                      <>
                        {t.engineeringLead} <strong>{profile.devBrand}</strong>: {lowerFirst(profile.engineeringApproach)}{" "}
                      </>
                    )}
                    {profile.creativeApproach && (
                      <>
                        {t.creativeLead} <strong>{profile.studioBrand}</strong>: {lowerFirst(profile.creativeApproach)}
                      </>
                    )}
                  </p>
                </Reveal>
              )}
            </div>
            <div className="split-links">
              <Link className="link-arrow" href={href("/about")}>
                {t.moreAbout} <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
              {profile.cv && (
                <a className="link-arrow" href="/cv" target="_blank" rel="noopener">
                  <Download size={15} aria-hidden="true" /> {t.downloadCv}
                </a>
              )}
            </div>
          </section>

          {experience.length > 0 && (
            <section id="experience" className="split-section" aria-labelledby="experience-title">
              <SectionTitle id="experience-title" index={number("experience")} kicker={t.experience} title={t.experienceTitle} />
              <ExperienceTimeline items={experience} locale={locale} />
            </section>
          )}

          {featured.length > 0 && (
            <section id="work" className="split-section" aria-labelledby="work-title">
              <SectionTitle id="work-title" index={number("work")} kicker={t.work} title={t.workTitle} />
              <ol className="hover-list">
                {featured.map((project) => (
                  <li key={project.id}>
                    <Reveal>
                      <ProjectCard project={project} locale={locale} />
                    </Reveal>
                  </li>
                ))}
              </ol>
              <div className="split-links">
                <Link className="link-arrow" href={href("/work")}>
                  {t.allWork} <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </section>
          )}

          {services.length > 0 && (
            <section id="services" className="split-section" aria-labelledby="services-title">
              <SectionTitle
                id="services-title"
                index={number("services")}
                kicker={t.services}
                title={t.servicesTitle}
                lede={t.servicesLede}
              />
              <ServicesGrid services={services} locale={locale} />
              <div className="split-links">
                <Link className="btn btn-accent" href={href("/contact")}>
                  {t.startProject} <ArrowRight className="arrow-right" size={16} aria-hidden="true" />
                </Link>
              </div>
            </section>
          )}

          {skillGroups.length > 0 && (
            <section id="toolkit" className="split-section" aria-labelledby="toolkit-title">
              <SectionTitle id="toolkit-title" index={number("toolkit")} kicker={t.toolkit} title={t.toolkitTitle} />
              <div className="toolkit">
                {skillGroups.map((group) => (
                  <Reveal key={group.category.id} className="toolkit-group">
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
            </section>
          )}
        </div>
      </div>

      <div id="studio">
        <StudioBand brand={profile.studioBrand} items={creative} categories={studioCategories} locale={locale} />
      </div>
    </>
  );
}

function lowerFirst(text: string) {
  return text.charAt(0).toLowerCase() + text.slice(1);
}
