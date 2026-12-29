import Link from "next/link";
import Doodle from "@/components/animations/Doodle";
import { cacheLife } from "next/cache";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import { localePath, type Locale } from "@/i18n/config";
import { dictionaryFor } from "@/i18n/dictionaries";
import { navigation } from "@/lib/site";
import type { ProfileDTO } from "@/lib/types";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export default function SiteFooter({ profile, locale }: { profile: ProfileDTO; locale: Locale }) {
  const dict = dictionaryFor(locale);
  const t = dict.footer;
  const href = (path: string) => localePath(locale, path);
  return (
    <footer className="site-footer theme-dark">
      <div className="wrap">
        <div className="footer-cta">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-index">05</span> {t.eyebrow}
            </p>
            <h2 style={{ marginTop: "var(--space-4)" }}>
              {t.headingA}{" "}
              <span className="doodle-wrap">
                {t.headingB}
                <Doodle kind="loop" color="var(--accent)" width={4} />
              </span>
              <span className="accent">?</span>
            </h2>
            <a className="footer-email" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </div>
          <div className="footer-cta-actions">
            <Link className="btn" href={href("/contact")}>
              {t.startEnquiry}
              <ArrowRight className="arrow-right" size={16} aria-hidden="true" />
            </Link>
            {profile.cv && (
              <a className="btn btn-outline" href="/cv" target="_blank" rel="noopener">
                <Download size={16} aria-hidden="true" />
                {t.downloadCv}
              </a>
            )}
          </div>
        </div>

        <div className="footer-grid">
          <div className="footer-brands">
            <p>
              <strong>{profile.devBrand}</strong>: {t.devLine}
            </p>
            <p>
              <strong>{profile.studioBrand}</strong>: {t.studioLine}
            </p>
          </div>

          <nav aria-label={t.nav}>
            <h3 className="eyebrow">{t.index}</h3>
            <ul>
              <li>
                <Link href={href("/")}>{dict.nav.home}</Link>
              </li>
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link href={href(item.href)}>{dict.nav[item.key]}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="eyebrow">{t.elsewhere}</h3>
            <ul>
              {profile.socials.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="link-arrow">
                    {s.label}
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="eyebrow">{t.basedIn}</h3>
            <ul>
              <li>{profile.location}</li>
              <li className="muted mono">UTC+1 · WAT</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © <CurrentYear /> {profile.fullName}
          </span>
          <span>
            {t.builtBy} {profile.devBrand}
          </span>
          <a href="#top" className="link-arrow">
            {t.backToTop}
          </a>
        </div>
      </div>

      <span className="footer-wordmark" aria-hidden="true">
        {profile.displayName}
      </span>
    </footer>
  );
}
