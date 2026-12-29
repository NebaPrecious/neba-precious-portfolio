import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
import { localePath, type Locale } from "@/i18n/config";
import { serviceIcon } from "@/lib/services";
import type { ServiceDTO } from "@/lib/types";

/** Service cards; each opens the contact form with the matching enquiry type. */
export default function ServicesGrid({ services, locale }: { services: ServiceDTO[]; locale: Locale }) {
  return (
    <ul className="services">
      {services.map((s, i) => {
        const Icon = serviceIcon(s.icon);
        const query = new URLSearchParams({ type: s.enquiryType });
        return (
          <li key={s.id}>
            <Reveal delay={i * 0.04} className="service">
              <span className="service-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <h3 className="service-title">
                <Link href={`${localePath(locale, "/contact")}?${query}`} className="stretched">
                  {s.title}
                  <ArrowUpRight className="service-arrow" size={16} aria-hidden="true" />
                </Link>
              </h3>
              <p className="service-text">{s.description}</p>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
