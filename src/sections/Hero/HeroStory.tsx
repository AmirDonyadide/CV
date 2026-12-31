import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { SkipLink } from "../../components/a11y/SkipLink";
import { cvHref } from "../../data/cv";
import { contactCopy } from "../Contact/contact.copy";
import { heroCopy } from "./hero.copy";
import { phaseAt } from "./hero.model";
import type { Locale } from "./hero.types";
import { HeroIdentity } from "./HeroIdentity";
import { HeroMetadata } from "./HeroMetadata";
import { HeroNavigation } from "./HeroNavigation";
import { HeroStage } from "./HeroStage";
import { heroStandsStill, useHeroTimeline } from "./useHeroTimeline";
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
  // Where the scene does not move, it is drawn complete from the first picture on.
  const [initialProgress] = useState(() => (heroStandsStill() ? 1 : 0));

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
          data-scroll-cue="pending"
          data-phase={phaseAt(initialProgress)}
          aria-labelledby="hero-title"
        >
          <div ref={viewportRef} className={styles.viewport}>
            <HeroIdentity
              copy={copy}
              cvHref={cvHref(locale)}
              cvDetail={contactCopy[locale].downloadDetail}
              onExploreWork={() => navigateTo("projects")}
            />
            <div className={styles.stageShell} data-stage-shell>
              <HeroStage label={copy.illustration} initialProgress={initialProgress} />
            </div>
            <HeroMetadata locale={locale} phases={copy.phases} detour={copy.detour} scrollHint={copy.scrollHint} />
          </div>
        </section>
        {children}
      </main>
    </>
  );
}
