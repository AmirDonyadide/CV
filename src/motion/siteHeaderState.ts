export interface SiteHeaderState {
  /** The hero has started to leave the viewport, so the header needs its own surface. */
  pastHero: boolean;
  /** The header is moved out of view to keep the section compositions unobstructed. */
  hidden: boolean;
  /** Scroll offset of the last registered direction change. */
  anchorY: number;
}

export interface SiteHeaderSample {
  scrollY: number;
  /** Scroll offset at which the hero begins to leave the viewport. */
  heroExit: number;
  /** A navigation jump is in flight; stay hidden until the visitor scrolls again. */
  held: boolean;
}

export interface SectionPosition<Target extends string> {
  target: Target;
  /** Distance from the top of the viewport to the top of the section. */
  top: number;
}

const DIRECTION_THRESHOLD = 6;
const HERO_EXIT_TOLERANCE = 4;

/**
 * The header stays in place while the hero is on screen. Past the hero it
 * hides while the visitor reads downwards and returns as soon as they scroll up.
 */
export function nextSiteHeaderState(previous: SiteHeaderState, sample: SiteHeaderSample): SiteHeaderState {
  const pastHero = sample.scrollY > sample.heroExit + HERO_EXIT_TOLERANCE;
  const delta = sample.scrollY - previous.anchorY;
  const moved = Math.abs(delta) > DIRECTION_THRESHOLD;
  const anchorY = moved ? sample.scrollY : previous.anchorY;

  if (!pastHero) return { pastHero, hidden: false, anchorY };
  if (sample.held || !previous.pastHero) return { pastHero, hidden: true, anchorY };

  return { pastHero, hidden: moved ? delta > 0 : previous.hidden, anchorY };
}

/** The last section whose top edge has passed the probe line is the current one. */
export function activeSectionTarget<Target extends string>(
  sections: ReadonlyArray<SectionPosition<Target>>,
  probeY: number,
): Target | null {
  let active: Target | null = null;
  for (const section of sections) {
    if (section.top <= probeY) active = section.target;
  }
  return active;
}
