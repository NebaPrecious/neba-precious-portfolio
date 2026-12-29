export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://neba-precious-portfolio.vercel.app"
).replace(/\/$/, "");

export const THEME_COOKIE = "theme";

/**
 * Primary navigation. `key` looks up the label in the dictionary (`nav`),
 * `index` is used for the editorial numbering. Paths are locale-free; wrap
 * them with `localePath()` / `href()` when rendering.
 */
export const navigation = [
  { href: "/work", key: "work", index: "01" },
  { href: "/studio", key: "studio", index: "02" },
  { href: "/about", key: "about", index: "03" },
  { href: "/contact", key: "contact", index: "04" },
] as const;
