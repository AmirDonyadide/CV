import type { HoldSide, ReadingAnchor } from "./readingAnchor.ts";

/**
 * Where a reader was on a page, kept with the page's own history entry
 * (`history.state`). An entry keeps its state through a reload and through
 * Back and Forward, and a second visit to the same address is another entry:
 * so every visit has its own place, and none is shared by address.
 */
export interface SavedPlace {
  /** Scroll offset when the place was noted. */
  y: number;
  /** The window then. The offset means the same place only in a window of the same size. */
  width: number;
  height: number;
  /** The text block the reader was on, and where it stood in the window. */
  anchor?: ReadingAnchor;
  /** The example scroll was playing, and how far it had played. */
  scene?: { id: string; variant: string; progress: number };
  /**
   * The example the reader is at, where its top edge stood in the window, and how far it had
   * played. Noted where the reading line runs through it and not through text beside it, where the
   * text beside it is held with it, and where a step was chosen in it by hand: wherever moving text
   * is at the line, that marks the place. `byHand` tells that scroll had no part in its state.
   * `side` is set for one that was on its way in or out: then its place in the window counts.
   * `through` is how many pixels the page had scrolled since one moved by hand was held.
   */
  figure?: { id: string; variant: string; top: number; progress?: number; byHand?: boolean; side?: HoldSide; through?: number };
  /** The text at the reading line, where that text is held in place: the card or the title of the example in play. */
  held?: ReadingAnchor;
  /**
   * The section whose story the page was in the middle of, and how far it was through the stretch in
   * which that story is held (0 to 1): the text beside it stands still for all of that stretch.
   */
  story?: { id: string; share: number };
  /**
   * The section at the reading line, and how far down it the line was (0 to 1). The coarsest mark:
   * used where neither text nor an example can be found again in another layout.
   */
  section?: { id: string; share: number };
}

/** The key of the place inside a history entry's state. */
export const PLACE_KEY = "readingPlace";

const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

const readSide = (side: unknown): { side?: HoldSide } => (side === "before" || side === "after" ? { side } : {});
const readAnchor = (kept: unknown): ReadingAnchor | null =>
  isRecord(kept) && isNumber(kept.index) && kept.index >= 0 && isNumber(kept.top)
    ? { index: Math.floor(kept.index), top: kept.top, ...readSide(kept.side) }
    : null;

/** The place kept in a history entry's state, or null when it holds none that can be used. */
export function placeInState(state: unknown): SavedPlace | null {
  const kept = isRecord(state) ? state[PLACE_KEY] : null;
  if (!isRecord(kept) || !isNumber(kept.y) || !isNumber(kept.width) || !isNumber(kept.height)) return null;

  const place: SavedPlace = { y: Math.max(0, kept.y), width: kept.width, height: kept.height };
  const { anchor, held, scene, figure, section } = kept;
  if (isRecord(section) && typeof section.id === "string" && isNumber(section.share)) {
    place.section = { id: section.id, share: Math.min(1, Math.max(0, section.share)) };
  }
  if (isRecord(figure) && typeof figure.id === "string" && typeof figure.variant === "string" && isNumber(figure.top)) {
    place.figure = {
      id: figure.id, variant: figure.variant, top: figure.top,
      ...(isNumber(figure.progress) ? { progress: Math.min(1, Math.max(0, figure.progress)) } : {}),
      ...(figure.byHand === true ? { byHand: true } : {}),
      ...(isNumber(figure.through) && figure.through > 0 ? { through: figure.through } : {}),
      ...readSide(figure.side),
    };
  }
  const block = readAnchor(anchor);
  if (block) place.anchor = block;
  const heldBlock = readAnchor(held);
  if (heldBlock) place.held = heldBlock;
  if (isRecord(scene) && typeof scene.id === "string" && typeof scene.variant === "string" && isNumber(scene.progress)) {
    place.scene = { id: scene.id, variant: scene.variant, progress: Math.min(1, Math.max(0, scene.progress)) };
  }
  return place;
}

/** A history entry's state with the reader's place noted in it. What else the state holds is kept. */
export function stateWithPlace(state: unknown, place: SavedPlace): Record<string, unknown> {
  return { ...(isRecord(state) ? state : {}), [PLACE_KEY]: place };
}

/**
 * The state for a new history entry made from this one (a link to another part
 * of the page). The place belongs to the entry it was noted in and is not
 * carried along: the new entry starts at its own target.
 */
export function stateWithoutPlace(state: unknown): Record<string, unknown> | null {
  if (!isRecord(state)) return null;
  const { [PLACE_KEY]: _place, ...rest } = state;
  return Object.keys(rest).length > 0 ? rest : null;
}

export type OpeningMove = "place" | "target" | "none";

/**
 * What a page does when it opens. A visit that comes back to a history entry
 * (a reload, Back, Forward) resumes at the place noted in that entry, also
 * where the address still names a part of the page: the hash records the last
 * link that was followed, the place where the reader actually was. Any other
 * visit goes to the part its address names, or stays at the top.
 */
export function openingMove({ place, hasTarget }: { place: SavedPlace | null; hasTarget: boolean }): OpeningMove {
  if (place) return "place";
  return hasTarget ? "target" : "none";
}

export type PlaceRoute = "scene" | "story" | "figure" | "held" | "anchor" | "section" | "offset";

/**
 * The ways back after the layout was switched under the reader, or its text
 * set in another language. The offset means nothing in another layout.
 */
export const LAYOUT_SWITCH_ROUTES: readonly PlaceRoute[] = ["scene", "story", "figure", "held", "anchor", "section"];

/**
 * The ways back to a place, best first. In a window of the same size the page
 * is laid out as it was: the text block the reader was on, or failing that the
 * offset, is exact. In another window the text has reflowed and every held
 * example plays over another stretch of scroll, so the example that was
 * playing leads, at the progress it had; then the example the reader was at,
 * and the text that was held beside it (both are noted only for a reader who
 * was at an example); then the text block; then the same part of the section;
 * and the offset is only a last resort.
 */
export function placeRoutes(place: SavedPlace, window: { width: number; height: number }): PlaceRoute[] {
  const sameWindow = place.width === window.width && place.height === window.height;
  return sameWindow ? ["anchor", "offset"] : [...LAYOUT_SWITCH_ROUTES, "offset"];
}

/**
 * Whether an example is in the middle of playing. At either end it rests: its first state before
 * anything has happened, its last from where every move of a drawing has ended (0.97).
 */
export const isMidPlay = (progress: number) => progress > 0.03 && progress < 0.97;

/**
 * Where something that stood `top` pixels below the top of a window `from` pixels high belongs in
 * a window `to` pixels high: at the same share of its height. A place noted in a tall window would
 * otherwise lie below the lower edge of a low one.
 */
export function windowOffset(top: number, from: number, to: number): number {
  return from > 0 && to > 0 && from !== to ? Math.round((top * to) / from) : top;
}

/**
 * The positions around `index` in a list of `length`, nearest first, as offsets: 0, +1, -1, +2, …
 * Those that fall outside the list are left out.
 */
export function nearestOffsets(length: number, index: number): number[] {
  const offsets: number[] = [];
  for (let distance = 0; distance < length; distance += 1) {
    for (const offset of distance === 0 ? [0] : [distance, -distance]) {
      if (index + offset >= 0 && index + offset < length) offsets.push(offset);
    }
  }
  return offsets;
}

/**
 * The scroll offset that puts something back where it stood: it stands `top` pixels below the
 * top of the window now and belongs `wanted` pixels below it. The result stays inside the page.
 */
export function scrollThatPuts(top: number, wanted: number, scrollY: number, maximumScroll: number): number {
  return Math.min(Math.max(0, maximumScroll), Math.max(0, Math.round(scrollY + top - wanted)));
}
