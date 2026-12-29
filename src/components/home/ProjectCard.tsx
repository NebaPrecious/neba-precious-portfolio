import Link from "next/link";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import MediaImage from "@/components/media/MediaImage";
import ProjectCover from "@/components/media/ProjectCover";
import { localePath, type Locale } from "@/i18n/config";
import { dictionaryFor } from "@/i18n/dictionaries";
import type { ProjectDTO } from "@/lib/types";

/**
 * Compact project card: the whole card is one link (stretched title link),
 * highlights on hover while sibling cards dim (see .hover-list). Projects
 * without screenshots get an auto-designed cover.
 */
export default function ProjectCard({ project, locale }: { project: ProjectDTO; locale: Locale }) {
  const t = dictionaryFor(locale);
  const thumb = project.cover ?? project.gallery[0] ?? project.video ?? null;

  return (
    <article className="pcard">
      <div className="pcard-side">
        <div className="pcard-thumb">
          {thumb && (thumb.kind === "image" || thumb.posterUrl) ? (
            <MediaImage media={thumb} fill sizes="(max-width: 900px) 84vw, 160px" alt="" />
          ) : (
            <ProjectCover name={project.name} slug={project.slug} technologies={project.technologies} />
          )}
        </div>
        {project.stage && <p className="pcard-stage mono">{project.stage}</p>}
      </div>
      <div className="pcard-body">
        <h3 className="pcard-title">
          <Link href={localePath(locale, `/work/${project.slug}`)} className="stretched">
            {project.name}
            {project.isSample && <span className="sample-badge">{t.projects.sample}</span>}
            <ArrowUpRight className="pcard-arrow" size={16} aria-hidden="true" />
          </Link>
        </h3>
        {project.category && <p className="pcard-cat">{project.category.name}</p>}
        <p className="pcard-summary">{project.summary}</p>
        {project.confidentialityNote && (
          <p className="pcard-note mono">
            <LockKeyhole size={12} aria-hidden="true" /> {t.projects.companyOwned}
          </p>
        )}
        {project.technologies.length > 0 && (
          <ul className="pill-list" aria-label={t.projects.technologies}>
            {project.technologies.map((tech) => (
              <li key={tech} className="pill">
                {tech}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
