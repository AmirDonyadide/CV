/*
 * Every breakpoint of the site, here, in the timelines and in the stylesheets, is given in em: 1 em is
 * 16 px unless the visitor has set a larger text size in the browser. The columns are measured in rem and
 * grow with that text, so the layout has to change with it too. In px a wide window kept its wide layout
 * under larger text, and the last column ran off its edge.
 * Where one layout ends the next begins: (max-width: 74.99875em) beside (min-width: 75em), 0.02 px apart.
 * A pair one pixel apart leaves windows between the two that belong to neither (zoom and larger text make
 * such widths common), and there nothing would be set up. Older Safari does not know the form "width < 75em".
 */

/** Width from which the two-column layouts with a sticky side panel are used: 1100 px at the default text size. */
export const WIDE_LAYOUT_QUERY = "(min-width: 68.75em)";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Width from which the homepage's header shows its links in a row instead of behind a menu button: 1050 px at the default text size. */
export const HEADER_ROW_QUERY = "(min-width: 65.625em)";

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
 * Windows in which the rail can keep an example in view while the list
 * scrolls: its text, its step buttons and its drawing at the least size. A
 * narrower rail wraps the text into more lines and needs a taller window.
 */
export const RAIL_HOLD_QUERY = "(min-width: 80em) and (min-height: 40rem), (min-height: 46rem)";

/**
 * Beside the list, scroll picks the example and plays it: every project is
 * held in view for a stretch of scroll and the rail follows. That needs the
 * rail, motion, and a window tall enough to show an example whole: the rail
 * stays in place for the whole list, so what does not fit could not be
 * scrolled to. With reduced motion or in a low window the visitor picks the
 * example, and in place an example is opened by its card.
 */
export const railScrollsExamples = (panel: AdditionalWorkPanel, reducedMotion: boolean, tallEnough: boolean) =>
  panel === "rail" && !reducedMotion && tallEnough;

/**
 * Which project's example is open after its card or button was used. In the rail one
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
