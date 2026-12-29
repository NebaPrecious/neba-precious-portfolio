import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageIntro from "@/components/layout/PageIntro";
import PlayHero from "@/components/play/PlayHero";
import { localePath } from "@/i18n/config";
import { dictionaryFor, getLocale } from "@/i18n/server";
import "@/styles/play.css";

export default async function NotFound() {
  const locale = await getLocale();
  const dict = dictionaryFor(locale);
  const t = dict.notFound;
  const href = (path: string) => localePath(locale, path);

  return (
    <>
      <title>{`${dict.meta.notFoundTitle} | Neba Precious`}</title>
      <PageIntro index="404" kicker={t.eyebrow} title={t.title} lede={t.text}>
        <Link href={href("/")} className="btn btn-accent">
          {t.home} <ArrowRight className="arrow-right" size={16} aria-hidden="true" />
        </Link>
        <Link href={href("/work")} className="btn btn-outline">
          {dict.nav.work}
        </Link>
        <Link href={href("/studio")} className="btn btn-outline">
          {dict.nav.studio}
        </Link>
      </PageIntro>
      <div className="wrap stage-wrap" style={{ paddingBottom: "var(--space-9)" }}>
        <PlayHero scene={{ type: "toybox", words: ["404"], props: ["reel", "play", "marbles"] }} />
      </div>
    </>
  );
}
