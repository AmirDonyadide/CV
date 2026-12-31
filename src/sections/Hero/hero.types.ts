export type Locale = "en" | "de" | "it";

export type HeroNavigationTarget =
  | "hero"
  | "projects"
  | "experience"
  | "journey"
  | "technical-stack"
  | "contact";

export interface HeroCopy {
  homeLabel: string;
  languageLabel: string;
  navLabel: string;
  work: string;
  experience: string;
  journey: string;
  stack: string;
  contact: string;
  quickCv: string;
  skipIntro: string;
  menu: string;
  closeMenu: string;
  role: string;
  tagline: string;
  exploreWork: string;
  downloadCv: string;
  scrollHint: string;
  /** How long the drawn route is against the straight line between its ends. It stands under the last phase. */
  detour: string;
  /** The three parts of the hero's scene, in order. */
  phases: readonly [orbit: string, valley: string, bridge: string];
  /** What the scene shows, in one or two sentences, for a reader who cannot see it. */
  illustration: string;
}
