/**
 * Auto-designed cover for a project with no screenshot yet: a branded card
 * built from the project's name, stack and a colour picked from its slug.
 * Honest by design: it reads as a title card, never as a fake screenshot.
 */
const TONES = ["mint", "sky", "violet", "gold", "coral"] as const;

function toneFor(slug: string) {
  let hash = 0;
  for (const ch of slug) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return TONES[hash % TONES.length];
}

function initialsOf(name: string) {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);
  if (words.length === 0) return "•";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export default function ProjectCover({
  name,
  slug,
  technologies = [],
  size = "card",
  className = "",
}: {
  name: string;
  slug: string;
  technologies?: string[];
  /** "thumb" = tiny (monogram only), "card" = list cards, "hero" = detail page. */
  size?: "thumb" | "card" | "hero";
  className?: string;
}) {
  return (
    <div className={`pcover ${className}`.trim()} data-tone={toneFor(slug)} data-size={size} aria-hidden="true">
      <span className="pcover-grid" />
      <span className="pcover-orb" />
      <span className="pcover-mono">{initialsOf(name)}</span>
      {size !== "thumb" && (
        <span className="pcover-text">
          <span className="pcover-name">{name}</span>
          {technologies.length > 0 && <span className="pcover-stack">{technologies.slice(0, 4).join(" · ")}</span>}
        </span>
      )}
    </div>
  );
}
