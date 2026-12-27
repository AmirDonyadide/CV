/** Width from which the two-column layouts with a sticky side panel are used. */
export const WIDE_LAYOUT_QUERY = "(min-width: 1100px)";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export type SelectedWorkLayout = "stage" | "stacked";

/**
 * Selected Work shows its illustrations either on a sticky stage beside the
 * project stories, or in the reading flow above each story. Only one of the
 * two is mounted. The stage needs room and motion: it is used from 1100 px
 * with normal motion, and the stacked layout everywhere else.
 */
export const selectedWorkLayout = (wide: boolean, reducedMotion: boolean): SelectedWorkLayout =>
  wide && !reducedMotion ? "stage" : "stacked";

export type AdditionalWorkPanel = "rail" | "inline";

/** Additional Work shows a project's example in a side rail from 1100 px, and in place under the project below it. */
export const additionalWorkPanel = (wide: boolean): AdditionalWorkPanel => (wide ? "rail" : "inline");

/**
 * Which project's example is open after its button was used. In the rail one
 * example is always shown, so choosing the open one keeps it; in place, the
 * same button closes it again.
 */
export function nextOpenExample<Id extends string>(panel: AdditionalWorkPanel, open: Id | null, chosen: Id): Id | null {
  return panel === "inline" && open === chosen ? null : chosen;
}

/**
 * The example on screen. The rail always shows one, the first project's until
 * another is chosen; in place nothing is open until a button is used. A
 * choice survives a change of layout in both directions.
 */
export function shownExample<Id extends string>(panel: AdditionalWorkPanel, open: Id | null, first: Id): Id | null {
  return panel === "rail" ? open ?? first : open;
}
