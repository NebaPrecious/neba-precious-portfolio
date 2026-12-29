import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowUpRight, Download } from "lucide-react";
import ContactForm from "@/components/contact/ContactForm";
import ContactFormFromQuery from "@/components/contact/ContactFormFromQuery";
import PageIntro from "@/components/layout/PageIntro";
import PlayHero from "@/components/play/PlayHero";
import SectionTitle from "@/components/layout/SectionTitle";
import { pageMetadata } from "@/i18n/metadata";
import { dictionaryFor, getLocale } from "@/i18n/server";
import { requireProfile } from "@/server/dal/public";
import "@/styles/play.css";
import "@/styles/contact.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = dictionaryFor(locale).meta;
  return pageMetadata(locale, "/contact", { title: t.contactTitle, description: t.contactDescription });
}

/**
 * The form is the point of this page, so it comes right after the title.
 * On large screens a small toy box sits under the contact details; phones
 * skip it so the form is one scroll away.
 */
export default async function ContactPage() {
  const locale = await getLocale();
  const t = dictionaryFor(locale).contact;
  const profile = await requireProfile(locale);

  return (
    <>
      <PageIntro
        index="04"
        kicker={t.label}
        title={
          <>
            {t.titleA} <span className="accent">{t.titleB}</span>
          </>
        }
        lede={t.intro}
      />

      <section className="section contact-section" aria-labelledby="form-title">
        <div className="wrap contact-grid">
          <aside className="contact-aside">
            <dl className="contact-details">
              <div>
                <dt>{t.email}</dt>
                <dd>
                  <a className="link-arrow" href={`mailto:${profile.email}`}>
                    {profile.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt>{t.basedIn}</dt>
                <dd>{profile.location}</dd>
              </div>
              {profile.socials.length > 0 && (
                <div>
                  <dt>{t.elsewhere}</dt>
                  <dd className="contact-socials">
                    {profile.socials.map((s) => (
                      <a key={s.url} className="link-arrow" href={s.url} target="_blank" rel="noopener noreferrer">
                        {s.label} <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    ))}
                  </dd>
                </div>
              )}
              {profile.cv && (
                <div>
                  <dt>{t.cv}</dt>
                  <dd>
                    <a className="link-arrow" href="/cv" target="_blank" rel="noopener">
                      <Download size={14} aria-hidden="true" /> {t.cvLink}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
            <PlayHero
              className="contact-stage"
              minWidth={960}
              fallbackWord="HI"
              scene={{ type: "toybox", words: ["HI"], props: ["envelope", "envelope", "marbles"] }}
            />
          </aside>

          <div>
            <SectionTitle id="form-title" title={t.formTitle} />
            <Suspense fallback={<ContactForm email={profile.email} />}>
              <ContactFormFromQuery email={profile.email} />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
