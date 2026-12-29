"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/client";

/** Public error boundary: never shows stack traces or internals. */
export default function RouteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { dict, href } = useI18n();
  const t = dict.error;
  return (
    <header className="page-intro wrap" style={{ minHeight: "70svh", paddingBottom: "var(--space-9)" }}>
      <p className="kicker">
        <span className="kicker-index">!</span>
        {t.eyebrow}
      </p>
      <h1 className="page-title">{t.title}</h1>
      <p className="page-lede">{t.text}</p>
      <div className="page-ctas">
        <button type="button" className="btn btn-accent" onClick={() => reset()}>
          {t.retry}
        </button>
        <Link href={href("/")} className="btn btn-outline">
          {t.home}
        </Link>
      </div>
    </header>
  );
}
