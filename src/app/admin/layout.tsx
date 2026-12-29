import type { Metadata } from "next";
import { I18nProvider } from "@/i18n/client";
import en from "@/i18n/dictionaries/en";
import { siteUrl } from "@/lib/site";
import { bootScript, sora } from "../shell";
import "../globals.css";

export { viewport } from "../shell";

/** Root layout for the private admin (English only, never indexed). */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Admin", template: "%s | Admin" },
  robots: { index: false, follow: false },
  icons: { icon: "/icon", apple: "/apple-icon" },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" className={`no-js ${sora.variable}`} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        {/* Shared widgets (theme toggle) read their labels from here. */}
        <I18nProvider locale="en" dict={en}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
