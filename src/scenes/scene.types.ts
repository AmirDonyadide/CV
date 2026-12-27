import type { Locale } from "../sections/Hero/hero.types";

/** Where a scene is shown: a static homepage preview, or the full example with its step buttons. */
export type SceneVariant = "preview" | "full";

/**
 * Element of a scene title, chosen by the page that places the scene: a heading
 * level, or a paragraph where the scene sits beside a heading it must not outrank.
 */
export type SceneHeading = "h2" | "h3" | "h4" | "p";

export interface SceneProps {
  locale: Locale;
  variant: SceneVariant;
  heading: SceneHeading;
}

export interface SceneStopCopy {
  /** Short name of the stop. */
  name: string;
  /** One or two sentences on what the drawing shows at this stop. */
  text: string;
}

/** Localized text of one scene. `Label` lists the scene's own labels. */
export interface SceneCopy<Label extends string = string> {
  stops: readonly [SceneStopCopy, SceneStopCopy, SceneStopCopy, SceneStopCopy];
  /** What in the example is invented, and what the project verified. */
  note: string;
  labels: Readonly<Record<Label, string>>;
}

export type LocalizedSceneCopy<Label extends string = string> = Readonly<Record<Locale, SceneCopy<Label>>>;

/** Replaces `{name}` placeholders in a scene's text with computed values, such as a count taken from the geometry. */
export function fillSceneCopy<Label extends string>(
  copy: SceneCopy<Label>,
  values: Readonly<Record<string, string | number>>,
): SceneCopy<Label> {
  const fill = (text: string) => text.replace(/\{(\w+)\}/g, (match, name: string) => (name in values ? String(values[name]) : match));
  const [first, second, third, fourth] = copy.stops.map((stop) => ({ name: fill(stop.name), text: fill(stop.text) }));
  const labels = Object.fromEntries(Object.entries<string>(copy.labels).map(([key, text]) => [key, fill(text)])) as Record<Label, string>;
  return { stops: [first, second, third, fourth], note: fill(copy.note), labels };
}
