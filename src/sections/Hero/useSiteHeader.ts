import { useCallback, useEffect, useRef, useState } from "react";
import {
  activeSectionTarget,
  nextSiteHeaderState,
  type SiteHeaderState,
} from "../../motion/siteHeaderState";
import type { HeroNavigationTarget } from "./hero.types";
import { heroStandsStill } from "./useHeroTimeline";

interface SiteHeaderView {
  pastHero: boolean;
  hidden: boolean;
  /** The scroll-driven intro exists and is still on screen. */
  introAvailable: boolean;
  activeTarget: HeroNavigationTarget | null;
}

/** Page sections in document order, mapped to the navigation entry that owns them. */
const sectionTargets: ReadonlyArray<readonly [sectionId: string, target: HeroNavigationTarget]> = [
  ["projects", "projects"],
  ["additional-work", "projects"],
  ["experience", "experience"],
  ["journey", "journey"],
  ["technical-stack", "technical-stack"],
  ["contact", "contact"],
];

const ACTIVE_SECTION_PROBE = 0.4;

export function useSiteHeader(heroRef: React.RefObject<HTMLElement | null>) {
  const [view, setView] = useState<SiteHeaderView>(() => ({
    pastHero: false,
    hidden: false,
    introAvailable: !heroStandsStill(),
    activeTarget: null,
  }));
  const heldRef = useRef(false);

  useEffect(() => {
    let state: SiteHeaderState = { pastHero: false, hidden: false, anchorY: window.scrollY };
    let frame = 0;

    const measure = () => {
      frame = 0;
      const hero = heroRef.current;
      const heroExit = hero ? hero.offsetTop + hero.offsetHeight - window.innerHeight : 0;
      state = nextSiteHeaderState(state, {
        scrollY: window.scrollY,
        heroExit: Math.max(0, heroExit),
        held: heldRef.current,
      });

      const activeTarget = activeSectionTarget(
        sectionTargets.map(([sectionId, target]) => ({
          target,
          top: document.getElementById(sectionId)?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY,
        })),
        window.innerHeight * ACTIVE_SECTION_PROBE,
      );
      const introAvailable = !state.pastHero && hero?.dataset.motionMode !== "static";

      setView((current) =>
        current.pastHero === state.pastHero
        && current.hidden === state.hidden
        && current.introAvailable === introAvailable
        && current.activeTarget === activeTarget
          ? current
          : { pastHero: state.pastHero, hidden: state.hidden, introAvailable, activeTarget });
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    const release = () => {
      heldRef.current = false;
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchstart", release, { passive: true });
    window.addEventListener("keydown", release);
    // The intro also comes and goes with a preference that changes while the page stands still.
    const modes = new MutationObserver(schedule);
    if (heroRef.current) modes.observe(heroRef.current, { attributes: true, attributeFilter: ["data-motion-mode"] });
    schedule();

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      modes.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchstart", release);
      window.removeEventListener("keydown", release);
    };
  }, [heroRef]);

  /** Keep the header out of the way while a navigation jump lands on its section. */
  const holdHidden = useCallback(() => {
    heldRef.current = true;
  }, []);

  return { ...view, holdHidden };
}
