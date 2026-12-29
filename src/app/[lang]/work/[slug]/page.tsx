import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, LockKeyhole } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
import MediaImage, { isPortrait } from "@/components/media/MediaImage";
import ProjectCover from "@/components/media/ProjectCover";
import CodeLinks from "@/components/work/CodeLinks";
import { localePath } from "@/i18n/config";
import { pageMetadata } from "@/i18n/metadata";
import { dictionaryFor, getLocale } from "@/i18n/server";
import { siteUrl } from "@/lib/site";
import { getProjectBySlug, getPublishedProjects } from "@/server/dal/public";
import "@/styles/work.css";

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  // At least one param is required for build-time validation under Cache Components.
  return projects.length > 0 ? projects.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const project = await getProjectBySlug(slug, locale);
  if (!project) return { title: dictionaryFor(locale).meta.notFoundTitle };
  const image = project.cover ?? project.gallery[0];
  const base = pageMetadata(locale, `/work/${project.slug}`, { title: project.name, description: project.summary });
  return {
    ...base,
    openGraph: { ...base.openGraph, images: image ? [{ url: image.url, alt: image.alt }] : undefined },
  };
}

export default async function ProjectPage({ params }: PageProps<"/[lang]/work/[slug]">) {
  const { slug } = await params;
  const locale = await getLocale();
  const dict = dictionaryFor(locale);
  const t = dict.project;
  const href = (path: string) => localePath(locale, path);
  const [project, all] = await Promise.all([getProjectBySlug(slug, locale), getPublishedProjects(locale)]);
  if (!project) notFound();

  const i = all.findIndex((p) => p.id === project.id);
  const prev = i > 0 ? all[i - 1] : null;
  const next = i < all.length - 1 ? all[i + 1] : null;
  const images = project.gallery.length > 0 ? project.gallery : project.cover ? [project.cover] : [];
  const allPhones = images.length > 0 && images.every(isPortrait);
  const video = project.video?.kind === "video" ? project.video : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.name,
    description: project.summary,
    applicationCategory: project.category?.name,
    url: project.demoUrl ?? `${siteUrl}${href(`/work/${project.slug}`)}`,
    author: { "@id": `${siteUrl}/#person` },
    ...(project.codeAccess === "public" && project.repoUrl ? { codeRepository: project.repoUrl } : {}),
  };

  return (
    <article>
      <header className="page-intro wrap detail-intro">
        <Link href={href("/work")} className="detail-back">
          <ArrowLeft size={14} aria-hidden="true" /> {t.back}
        </Link>
        <p className="kicker" style={{ marginTop: "var(--space-6)" }}>
          <span className="kicker-index">{String(i + 1).padStart(2, "0")}</span>
          {project.category?.name ?? dict.nav.work}
          {project.isSample && <span className="sample-badge">{dict.projects.sample}</span>}
        </p>
        <h1 id="page-title" className="page-title">
          {project.name}
        </h1>
        <p className="page-lede">{project.summary}</p>
        <div className="page-ctas">
          {project.demoUrl && (
            <a className="btn btn-accent" href={project.demoUrl} target="_blank" rel="noopener noreferrer">
              {dict.projects.demo} <ArrowUpRight className="arrow-diag" size={16} aria-hidden="true" />
            </a>
          )}
          <CodeLinks project={project} locale={locale} className="btn btn-outline" />
        </div>
      </header>

      <div className="wrap">
        {video ? (
          <figure className="detail-video">
            <video
              src={video.url}
              poster={video.posterUrl ?? undefined}
              controls
              playsInline
              preload="metadata"
              aria-label={`${project.name}: ${t.demoVideo}`}
            />
          </figure>
        ) : images.length === 0 ? (
          <div className="detail-cover">
            <ProjectCover name={project.name} slug={project.slug} technologies={project.technologies} size="hero" />
          </div>
        ) : null}

        <dl className="detail-meta">
          {project.role && (
            <div>
              <dt>{t.role}</dt>
              <dd>{project.role}</dd>
            </div>
          )}
          {project.stage && (
            <div>
              <dt>{t.stage}</dt>
              <dd>{project.stage}</dd>
            </div>
          )}
          {project.year && (
            <div>
              <dt>{t.year}</dt>
              <dd>{project.year}</dd>
            </div>
          )}
          {project.technologies.length > 0 && (
            <div className="detail-meta-wide">
              <dt>{t.stack}</dt>
              <dd>
                <ul className="tag-list" style={{ marginTop: "0.4rem" }}>
                  {project.technologies.map((tech) => (
                    <li key={tech} className="tag">
                      {tech}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
        </dl>

        <div className="detail-body">
          <div className="stack">
            {project.confidentialityNote && (
              <p className="notice">
                <LockKeyhole size={16} aria-hidden="true" />
                <span>{project.confidentialityNote}</span>
              </p>
            )}
            {project.body && (
              <div className="prose">
                {project.body.split(/\n{2,}/).map((para, k) => (
                  <p key={k}>{para}</p>
                ))}
              </div>
            )}
          </div>

          {images.length > 0 && (
            <div className={`gallery ${allPhones ? "" : "gallery-wide"}`}>
              {images.map((m, k) => (
                <Reveal key={m.id} delay={k * 0.05}>
                  <figure className="frame">
                    <div className="frame-media">
                      <MediaImage
                        media={m}
                        sizes={allPhones ? "(max-width: 900px) 62vw, 16vw" : "(max-width: 900px) 92vw, 60vw"}
                        priority={k === 0}
                      />
                    </div>
                    {m.alt && <figcaption className="frame-caption">{m.alt}</figcaption>}
                  </figure>
                </Reveal>
              ))}
            </div>
          )}
        </div>

        {(prev || next) && (
          <nav className="pager" aria-label={t.more}>
            {prev && (
              <Link href={href(`/work/${prev.slug}`)}>
                <span className="eyebrow">← {t.previous}</span>
                <strong>{prev.name}</strong>
              </Link>
            )}
            {next && (
              <Link href={href(`/work/${next.slug}`)} className="pager-next">
                <span className="eyebrow">{t.next} →</span>
                <strong>{next.name}</strong>
              </Link>
            )}
          </nav>
        )}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </article>
  );
}
