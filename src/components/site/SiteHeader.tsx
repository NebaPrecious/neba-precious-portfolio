"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import LanguageSwitch from "./LanguageSwitch";
import ThemeToggle from "./ThemeToggle";
import { useI18n } from "@/i18n/client";
import { stripLocale } from "@/i18n/config";
import { navigation } from "@/lib/site";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Desktop: floating pill with the full nav.
 * Mobile: slim bar (wordmark + theme) that slides away while scrolling down
 * and returns when scrolling up; navigation lives in <MobileDock>.
 */
export default function SiteHeader({ name }: { name: string }) {
  const pathname = stripLocale(usePathname());
  const { dict, href } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        setScrolled(y > 8);
        // Ignore tiny jitters; hide after scrolling down past the first screenful.
        if (Math.abs(y - last) > 6) {
          setHidden(y > last && y > 240);
          last = y;
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header
      className={`site-header${pathname.startsWith("/studio") ? " screen" : ""}`}
      data-scrolled={scrolled}
      data-hidden={hidden}
    >
      <div className="wrap site-header-inner">
        <Link href={href("/")} className="wordmark" aria-label={`${name}, ${dict.nav.homeAria}`}>
          <span className="split-mark" aria-hidden="true" />
          {name}
        </Link>

        <nav className="site-nav" aria-label={dict.nav.primary}>
          <ul>
            {navigation.map((item) => (
              <li key={item.href}>
                <Link href={href(item.href)} aria-current={isActive(pathname, item.href) ? "page" : undefined}>
                  <span className="mono" aria-hidden="true">
                    {item.index}
                  </span>
                  {dict.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <LanguageSwitch />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
