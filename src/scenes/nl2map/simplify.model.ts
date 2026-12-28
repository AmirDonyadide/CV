import { polygonPath, type XY } from "../../geometry/polygon.ts";
import { arriving, leaving, leg, mix, type SceneModel } from "../progress.ts";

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

/** The outline with its offsets at `amount` of their depth: 1 is the detailed outline, 0 the simplified one. */
export function outlineAt(amount: number): XY[] {
  return mainShape.flatMap((corner, wall) => {
    const offset = offsets.find((item) => item.wall === wall);
    return offset ? [corner, ...offsetCorners(offset, amount)] : [corner];
  });
}

export const detailedOutline = outlineAt(1);
export const detailedPath = polygonPath(detailedOutline);
export const simplifiedPath = polygonPath(mainShape);

/** The corners that stand off a wall: the ones a simpler outline does without. */
export const offsetMarks: readonly XY[] = offsets.flatMap((offset) => offsetCorners(offset, 1).slice(1, 3));

/** The small area each offset adds to or cuts from the building. */
export const offsetPatches = offsets.map((offset) => polygonPath(offsetCorners(offset, 1))).join("");

export const cornerCounts = { detailed: detailedOutline.length, simplified: mainShape.length, offsets: offsets.length };

/** Stops: detailed boundary, read the instruction, identify small offsets, retain the main shape. */
export const simplifyModel: SceneModel = (progress) => {
  const read = leg(progress, 0);
  const mark = leg(progress, 1);
  const apply = leg(progress, 2);
  return {
    // The placeholder is gone before the instruction stands in its place.
    placeholder: { opacity: leaving(read) },
    prompt: { opacity: arriving(read) },
    operation: { opacity: mark },
    outline: { d: polygonPath(outlineAt(1 - apply)) },
    marks: { opacity: mark * (1 - apply) },
    previous: { opacity: mix(0, 0.9, apply) },
    simplified: { opacity: apply },
    "count-before": { opacity: leaving(apply) },
    "count-after": { opacity: arriving(apply) },
    "key-offset": { opacity: 0.35 + 0.65 * mark * (1 - apply) },
    "key-simplified": { opacity: 0.35 + 0.65 * apply },
    "key-previous": { opacity: 0.35 + 0.65 * apply },
  };
};
