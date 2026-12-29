import type { Metadata } from "next";
import Link from "next/link";
import { bootScript, sora } from "./shell";
import "./globals.css";
import "@/styles/notfound.css";

export const metadata: Metadata = {
  title: "Page not found | Neba Precious",
  robots: { index: false },
  icons: { icon: "/icon", apple: "/apple-icon" },
};

/**
 * Shown for URLs that match no route at all. It renders outside the site
 * layout, so it is a small, self-contained bilingual page.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={`no-js ${sora.variable}`} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <main id="main" className="nf wrap">
          <p className="eyebrow">404</p>
          <h1 className="nf-title">This frame didn&apos;t make the cut.</h1>
          <p className="lede">The page you were looking for doesn&apos;t exist or has moved.</p>
          <p className="lede nf-fr" lang="fr">
            Cette page n&apos;existe pas ou a été déplacée.
          </p>
          <div className="nf-ctas">
            <Link href="/" className="btn btn-accent">
              Back to home
            </Link>
            <Link href="/fr" className="btn btn-outline" lang="fr">
              Accueil en français
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
