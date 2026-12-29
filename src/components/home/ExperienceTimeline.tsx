import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
import type { Locale } from "@/i18n/config";
import { dictionaryFor } from "@/i18n/dictionaries";
import type { ExperienceDTO } from "@/lib/types";

/** Vertical timeline: dates on the left, role and place on the right. */
export default function ExperienceTimeline({ items, locale }: { items: ExperienceDTO[]; locale: Locale }) {
  const t = dictionaryFor(locale).home;
  return (
    <ol className="timeline">
      {items.map((item, i) => (
        <li key={item.id}>
          <Reveal delay={i * 0.04} className="timeline-item">
            <p className="timeline-when">
              {item.start}
              {" – "}
              {item.end || t.present}
            </p>
            <div className="timeline-body">
              <h3 className="timeline-role">{item.role}</h3>
              <p className="timeline-org">
                {item.url ? (
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="link-arrow">
                    {item.organization} <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                ) : (
                  item.organization
                )}
                {item.location && <span className="timeline-loc"> · {item.location}</span>}
                <span className="timeline-kind">{t.experienceKinds[item.kind]}</span>
              </p>
              {item.description && <p className="timeline-text">{item.description}</p>}
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
