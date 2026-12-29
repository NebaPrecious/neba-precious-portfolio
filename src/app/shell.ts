import type { Viewport } from "next";
import { Sora } from "next/font/google";
import { THEME_COOKIE } from "@/lib/site";

/**
 * One typeface everywhere (headings, body, labels, admin): Sora.
 * Shared by the site and admin root layouts.
 */
export const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  colorScheme: "dark light",
  // Lets the dock sit above the iPhone home indicator (safe-area insets).
  viewportFit: "cover",
  themeColor: "#0b1a30",
};

/**
 * Runs before first paint: applies the saved theme (cookie, default dark),
 * and marks JS as available so reveal animations can run.
 */
export const bootScript = `(function(){var d=document.documentElement;d.classList.remove("no-js");try{var m=document.cookie.match(/(?:^|; )${THEME_COOKIE}=(light|dark)/);d.setAttribute("data-theme",m?m[1]:"dark");}catch(e){}})();`;
