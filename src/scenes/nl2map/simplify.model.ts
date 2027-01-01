import { polygonArea, polygonPath, type XY } from "../../geometry/polygon.ts";
import { arriving, leaving, leg, mix, span, type SceneModel } from "../progress.ts";

// 1B. One building whose outline carries six small offsets. Simplifying moves
// every offset back onto the wall it sits on; the large recess is part of the
// building's shape and stays.

/** The main shape: an L. Its three recess corners are meaningful and are kept. */
export const mainShape: readonly XY[] = [[190, 110], [530, 110], [530, 220], [410, 220], [410, 300], [190, 300]];

/**
 * A small offset on one wall: it leaves the wall at `from`, runs `depth` units
 * off it and returns at `to`. `axis` is the wall's direction.
 */
interface Offset { wall: number; axis: "x" | "y"; from: number; to: number; depth: number }

// One per wall, in the order the outline is walked. `wall` is the index of the
// main-shape vertex the wall starts at.
const offsets: readonly Offset[] = [
  { wall: 0, axis: "x", from: 268, to: 306, depth: -16 },
  { wall: 1, axis: "y", from: 150, to: 176, depth: 14 },
  { wall: 2, axis: "x", from: 486, to: 462, depth: 12 },
  { wall: 3, axis: "y", from: 250, to: 272, depth: 12 },
  { wall: 4, axis: "x", from: 330, to: 304, depth: -12 },
  { wall: 5, axis: "y", from: 240, to: 212, depth: -14 },
];

/** The four corners of an offset: on the wall, off it, off it, back on the wall. */
function offsetCorners(offset: Offset, amount: number): XY[] {
  const [wx, wy] = mainShape[offset.wall];
  const out = offset.depth * amount;
  return offset.axis === "x"
    ? [[offset.from, wy], [offset.from, wy + out], [offset.to, wy + out], [offset.to, wy]]
    : [[wx, offset.from], [wx + out, offset.from], [wx + out, offset.to], [wx, offset.to]];
}

/**
 * The outline with its offsets at `amount` of their depth: 1 is the detailed outline, 0 the simplified one. A list
 * gives every offset its own amount, in the order the outline is walked.
 */
export function outlineAt(amount: number | readonly number[]): XY[] {
  return mainShape.flatMap((corner, wall) => {
    const index = offsets.findIndex((item) => item.wall === wall);
    return index < 0 ? [corner] : [corner, ...offsetCorners(offsets[index], typeof amount === "number" ? amount : amount[index])];
  });
}

/** What is left of each offset while they collapse, one after another. */
export const offsetAmounts = (apply: number) => offsets.map((_, index) => 1 - span(apply, index / offsets.length, (index + 0.8) / offsets.length));
/** Corners of the outline: an offset that has reached its wall has none of its own any more. */
export const cornersAt = (amounts: readonly number[]) => mainShape.length + 4 * amounts.filter((amount) => amount > 0).length;

export const detailedOutline = outlineAt(1);
export const detailedPath = polygonPath(detailedOutline);
export const simplifiedPath = polygonPath(mainShape);

/** The corners that stand off a wall: the ones a simpler outline does without. */
export const offsetMarksAt = (amounts?: readonly number[]) =>
  offsets.flatMap((offset, index) => offsetCorners(offset, amounts?.[index] ?? 1).slice(1, 3));
export const offsetMarks = offsetMarksAt();

/** The small area each offset adds to or cuts from the building. */
export const offsetPatches = offsets.map((offset) => polygonPath(offsetCorners(offset, 1))).join("");

export const cornerCounts = { detailed: detailedOutline.length, simplified: mainShape.length, offsets: offsets.length };

/** What the simplification does to the building's area, in percent: some offsets stood out from their walls, one was cut in. */
export const simplifiedAreaChange = (polygonArea(mainShape) / polygonArea(detailedOutline) - 1) * 100;

/** Stops: detailed boundary, read the instruction, identify small offsets, retain the main shape. */
export const simplifyModel: SceneModel = (progress) => {
  const read = leg(progress, 0);
  const mark = leg(progress, 1);
  const apply = leg(progress, 2);
  const amounts = offsetAmounts(apply);
  return {
    // The placeholder is gone before the instruction stands in its place.
    placeholder: { opacity: leaving(read) },
    prompt: { opacity: arriving(read) },
    operation: { opacity: mark },
    outline: { d: polygonPath(outlineAt(amounts)) },
    marks: { opacity: mark * (1 - apply) },
    previous: { opacity: mix(0, 0.9, apply) },
    // The result is drawn over the outline once every offset has gone, and its area is known only then.
    simplified: { opacity: span(apply, 0.95, 1) },
    corners: { text: String(cornersAt(amounts)) },
    "area-after": { opacity: span(apply, 0.95, 1) },
    "key-offset": { "--lit": mark * (1 - apply) },
    "key-simplified": { "--lit": apply },
    "key-previous": { "--lit": apply },
  };
};
