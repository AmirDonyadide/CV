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
/** Below this height a pinned preview leaves too little room for its map after the caption wraps. */
export const SELECTED_STAGE_QUERY = `${WIDE_LAYOUT_QUERY} and (min-height: 32em)`;
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Width from which the homepage's header shows its links in a row instead of behind a menu button: 1050 px at the default text size. */
export const HEADER_ROW_QUERY = "(min-width: 65.625em)";

export type SelectedWorkLayout = "stage" | "stacked";

/**
 * Selected Work shows its illustrations either on a sticky stage beside the
 * project stories, or in the reading flow above each story. Only one of the
 * two is mounted. The stage needs room and motion: it is used from 1100 px
 * and 512 px high with normal motion, and the stacked layout everywhere else.
 */
export const selectedWorkLayout = (wide: boolean, reducedMotion: boolean): SelectedWorkLayout =>
  wide && !reducedMotion ? "stage" : "stacked";
