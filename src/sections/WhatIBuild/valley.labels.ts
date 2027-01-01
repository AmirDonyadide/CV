import { CELL } from "./valley.geometry.ts";
import type { View } from "./valley.camera.ts";

// Where the two labels stand that lie over the map: the name of the marked cell, and the scale bar. Both are HTML
// over the canvas, so neither may cover the cell, at any moment of the story and in a picture of any size.

export interface Box { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number }
interface Size { readonly width: number; readonly height: number }
interface Mark { readonly x: number; readonly y: number }

/** Pixels between the mark and its label, at best and at least, and between a label and the edge of the map. */
const AWAY = { best: 22, least: 5, edge: 6 } as const;

/** Pixels the brackets reach from the middle of the marked cell. */
export const markReach = ({ scale }: Pick<View, "scale">) => Math.max((CELL * scale) / 2 + 6, 13);
export const markBox = (view: Pick<View, "scale">, { x, y }: Mark): Box => {
  const reach = markReach(view);
  return { left: x - reach, top: y - reach, right: x + reach, bottom: y + reach };
};
const meet = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

export interface LabelPlace { readonly box: Box; readonly below: boolean; /** Length of the stem between the mark and the label. */ readonly stem: number }

/**
 * The label stands over the cell, or under a cell that lies too near the upper edge of the whole map. The side is read
 * off that last view and kept for the whole story: so the label never changes sides while the view moves.
 */
export function placeLabel(view: View, mark: Mark, whole: View, wholeMark: Mark, { width, height }: Size): LabelPlace {
  const below = wholeMark.y - markReach(whole) - AWAY.least - height < whole.frame.top;
  const { frame } = view;
  const reach = markReach(view);
  const left = Math.min(frame.right - AWAY.edge - width, Math.max(frame.left + AWAY.edge, mark.x - width / 2));
  // Where a few pixels are missing over the cell on the way, the label moves up over the numbers of the columns rather than onto the cell.
  const top = below
    ? Math.max(mark.y + reach + AWAY.least, Math.min(mark.y + reach + AWAY.best, frame.bottom - AWAY.edge - height))
    : Math.max(0, Math.min(mark.y - reach - AWAY.least - height, Math.max(frame.top + AWAY.edge, mark.y - reach - AWAY.best - height)));
  return { box: { left, top, right: left + width, bottom: top + height }, below, stem: Math.max(0, below ? top - mark.y - reach : mark.y - reach - top - height) };
}

/** The scale bar stands in the lower right corner. Where the cell or its label is there it takes the next free one, and if none is free it is left out. */
export function placeScale({ frame }: Pick<View, "frame">, { width, height }: Size, taken: readonly Box[]): Box | null {
  const [right, left, bottom, top] = [frame.right - 10 - width, frame.left + 10, frame.bottom - 9 - height, frame.top + 9];
  return [[right, bottom], [left, bottom], [right, top], [left, top]]
    .map(([x, y]) => ({ left: x, top: y, right: x + width, bottom: y + height }))
    .find((box) => !taken.some((other) => meet(box, other))) ?? null;
}
