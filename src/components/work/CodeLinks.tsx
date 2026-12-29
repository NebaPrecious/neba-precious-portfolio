import Link from "next/link";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { localePath, type Locale } from "@/i18n/config";
import { dictionaryFor, fill } from "@/i18n/dictionaries";
import type { ProjectDTO } from "@/lib/types";

/**
 * Source-code link that respects the project's code access setting:
 * public repo link, "available on request" (opens a prefilled contact form),
 * or nothing at all for private / company code.
 */
export default function CodeLinks({
  project,
  locale,
  className = "link-arrow",
}: {
  project: Pick<ProjectDTO, "name" | "repoUrl" | "codeAccess">;
  locale: Locale;
  className?: string;
}) {
  const t = dictionaryFor(locale);

  if (project.codeAccess === "public" && project.repoUrl) {
    return (
      <a href={project.repoUrl} className={className} target="_blank" rel="noopener noreferrer">
        {t.projects.source} <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    );
  }

  if (project.codeAccess === "on_request") {
    const subject = fill(t.project.codeRequestSubject, { name: project.name });
    const query = new URLSearchParams({ type: "software", subject });
    return (
      <Link href={`${localePath(locale, "/contact")}?${query}`} className={className}>
        <LockKeyhole size={14} aria-hidden="true" /> {t.projects.codeOnRequest}
      </Link>
    );
  }

  return null;
}
