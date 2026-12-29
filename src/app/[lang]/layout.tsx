import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EasterEgg from "@/components/site/EasterEgg";
import MobileDock from "@/components/site/MobileDock";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import Spotlight from "@/components/site/Spotlight";
import PersonStructuredData from "@/components/seo/PersonStructuredData";
import { I18nProvider } from "@/i18n/client";
import { hasLocale, locales, ogLocale } from "@/i18n/config";
import { localeAlternates } from "@/i18n/metadata";
import { dictionaryFor } from "@/i18n/server";
import { siteUrl } from "@/lib/site";
import { requireProfile } from "@/server/dal/public";
import { bootScript, sora } from "../shell";
import "../globals.css";

export { viewport } from "../shell";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = dictionaryFor(lang).meta;
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t.siteTitle, template: "%s | Neba Precious" },
    description: t.siteDescription,
    applicationName: "Neba Precious",
    authors: [{ name: "Neba Precious Ngeh", url: siteUrl }],
    creator: "Neba Precious Ngeh",
    publisher: "Neba Precious Ngeh",
    category: "technology",
    keywords: [
      "Neba Precious",
      "Neba Precious Ngeh",
      "Dev Pre_elite",
      "Preelite Visual Creatives",
      "Software Engineer",
      "Full-Stack Developer",
      "Video Editor",
      "Videographer",
      "Douala",
      "Cameroon",
      "Cameroun",
    ],
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    openGraph: {
      type: "website",
      locale: ogLocale[lang],
      alternateLocale: lang === "en" ? ogLocale.fr : ogLocale.en,
      siteName: "Neba Precious",
      title: t.siteTitle,
      description: t.siteDescription,
    },
    twitter: { card: "summary_large_image", title: t.siteTitle, description: t.siteDescription },
    alternates: localeAlternates(lang, "/"),
  };
}

export default async function SiteRootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = dictionaryFor(lang);
  const profile = await requireProfile(lang);

  return (
    <html lang={lang} className={`no-js ${sora.variable}`} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <I18nProvider locale={lang} dict={dict}>
          <a className="skip-link" href="#main">
            {dict.nav.skip}
          </a>
          <span id="top" />
          <Spotlight />
          <EasterEgg />
          <SiteHeader name={profile.displayName} />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter profile={profile} locale={lang} />
          <MobileDock />
          <PersonStructuredData profile={profile} />
        </I18nProvider>
      </body>
    </html>
  );
}
