import Link from "next/link";
import { ArrowRight } from "lucide-react";
import MediaImage from "@/components/media/MediaImage";
import SplitCube from "./SplitCube";
import type { ProfileDTO } from "@/lib/types";

export type HomeHeroText = {
  availability: Record<ProfileDTO["availability"], string>;
  portraitAlt: string;
};

/**
 * Calm, portrait-led landing: who you are, one line, two doors.
 * No entrance theatrics; a small CSS 3D cube is the only moving accent.
 */
export default function HomeHero({
  profile,
  text,
  workHref,
  studioHref,
}: {
  profile: ProfileDTO;
  text: HomeHeroText;
  workHref: string;
  studioHref: string;
}) {
  return (
    <section className="home-hero" aria-labelledby="hero-title">
      <div className="wrap home-hero-grid">
        <div className="home-hero-copy">
          <p className="home-hero-status">
            <span className="status-dot" data-state={profile.availability} aria-hidden="true" />
            {text.availability[profile.availability]}
            <span aria-hidden="true">·</span>
            {profile.location}
          </p>
          <h1 id="hero-title" className="home-hero-name">
            {profile.displayName}
          </h1>
          <p className="home-hero-titles">{profile.titles.join(" & ")}</p>
          <p className="home-hero-intro">{profile.heroIntro}</p>
          <div className="home-hero-ctas">
            <Link href={workHref} className="btn btn-accent">
              {profile.devBrand} <ArrowRight className="arrow-right" size={16} aria-hidden="true" />
            </Link>
            <Link href={studioHref} className="btn btn-outline">
              {profile.studioBrand} <ArrowRight className="arrow-right" size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="home-hero-visual">
          {profile.portrait && (
            <figure className="home-hero-portrait">
              <MediaImage
                media={profile.portrait}
                fill
                priority
                sizes="(max-width: 900px) 80vw, 34vw"
                alt={profile.portrait.alt || text.portraitAlt}
              />
            </figure>
          )}
          <SplitCube />
        </div>
      </div>
    </section>
  );
}
