import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { SkipLink } from "../../components/a11y/SkipLink";
import { contactDetails } from "../../data/contact";
import { contactCopy } from "../Contact/contact.copy";
import { heroCopy } from "./hero.copy";
import type { Locale } from "./hero.types";
import { HeroIdentity } from "./HeroIdentity";
import { HeroMetadata } from "./HeroMetadata";
import { HeroNavigation } from "./HeroNavigation";
import { HeroStage } from "./HeroStage";
import { useHeroTimeline } from "./useHeroTimeline";
import styles from "./Hero.module.css";

/** "Skip intro" leaves the hero sequence and lands on the first content section. */
const FIRST_CONTENT_SECTION = "work";

interface HeroStoryProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  /** The page's main content: the hero, and the sections that follow it. */
  mainRef: RefObject<HTMLElement | null>;
  children: ReactNode;
}

export function HeroStory({ locale, onLocaleChange, mainRef, children }: HeroStoryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const { navigateTo, skipIntro } = useHeroTimeline({ sectionRef, viewportRef });
  const copy = heroCopy[locale];

  useLayoutEffect(() => {
    document.getElementById("hero-prepaint")?.remove();
  }, []);

  return (
    <>
      <SkipLink locale={locale} targetId="hero-title" onFollow={() => skipIntro()} />
      {/* The header sits outside the pinned hero, so it stays reachable on every section, and outside the
          main content, so that a screen reader finds the one and the other as landmarks of their own. */}
      <HeroNavigation
        copy={copy}
        heroRef={sectionRef}
        locale={locale}
        onLocaleChange={onLocaleChange}
        onSkipIntro={() => skipIntro(FIRST_CONTENT_SECTION)}
        onNavigate={navigateTo}
      />
      <main ref={mainRef}>
        <section
          id="hero"
          ref={sectionRef}
          className={styles.hero}
          data-motion-mode="pending"
          data-coordinate-intro="pending"
          aria-labelledby="hero-title"
        >
          <div ref={viewportRef} className={styles.viewport}>
            <HeroStage />
            <HeroIdentity
              copy={copy}
              cvHref={contactDetails.cv.href}
              cvDetail={contactCopy[locale].downloadDetail}
              onExploreWork={() => navigateTo("projects")}
            />
            <HeroMetadata labels={copy.metadataStates} scrollHint={copy.scrollHint} />
          </div>
        </section>
        {children}
      </main>
    </>
  );
}
