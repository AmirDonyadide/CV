import { polygonArea, polygonPath, rotate, type XY } from "../../geometry/polygon.ts";
import { clampProgress, round, span, type SceneFrame } from "../progress.ts";
import { NL2MAP_ROTATION, NL2MAP_ROTATION_CENTRE } from "./remove.model.ts";

// Before and after. One invented block of thirteen footprints, drawn twice: as
// it was mapped, and after the three kinds of change the examples on the page
// show one at a time (remove, simplify, merge). Nothing here is traced from a
// real map, and the changed side is written out by hand: it is not what a model
// or the thesis pipeline produced. A divider splits the drawing between the two.

export const SPLIT_SIZE = { width: 720, height: 400 } as const;

/** How far a corner may stand off a wall and still count as a small offset that simplifying takes away. */
export const SMALL_OFFSET = 8;
/** The widest gap between two facing walls that merging bridges. */
export const NARROW_GAP = 8;

/** What happens to a footprint on the generalized side. */
export type Change = "kept" | "simplified" | "merged" | "removed";

interface Kept { id: string; change: "kept"; outline: readonly XY[] }
interface Removed { id: string; change: "removed"; outline: readonly XY[] }
/** A footprint whose small offsets are taken away: `result` keeps every corner of the main shape and nothing else. */
interface Simplified { id: string; change: "simplified"; outline: readonly XY[]; result: readonly XY[] }
/** Two footprints a narrow gap apart, and the one footprint that bridges the gap between their facing walls. */
interface Merged { id: string; change: "merged"; parts: readonly [readonly XY[], readonly XY[]]; bridge: readonly XY[]; result: readonly XY[] }

export type BlockFeature = Kept | Removed | Simplified | Merged;

/**
 * The block, in the drawing's own coordinates before it is turned. Two streets
 * cross it; the footprints stand in the four quarters between them.
 */
export const features: readonly BlockFeature[] = [
  // North-west quarter
  {
    id: "house-nw", change: "simplified",
    outline: [
      [118, 96], [146, 96], [146, 90], [166, 90], [166, 96], [214, 96], [214, 108], [220, 108], [220, 126], [214, 126], [214, 140],
      [176, 140], [176, 178], [158, 178], [158, 184], [138, 184], [138, 178], [118, 178], [118, 150], [123, 150], [123, 132], [118, 132],
    ],
    result: [[118, 96], [214, 96], [214, 140], [176, 140], [176, 178], [118, 178]],
  },
  {
    id: "pair-nw", change: "merged",
    parts: [
      [[232, 104], [280, 104], [280, 170], [232, 170]],
      [[288, 118], [332, 118], [332, 170], [288, 170]],
    ],
    bridge: [[280, 118], [288, 118], [288, 170], [280, 170]],
    result: [[232, 104], [280, 104], [280, 118], [332, 118], [332, 170], [232, 170]],
  },
  // North-east quarter
  {
    id: "hall-ne", change: "simplified",
    outline: [
      [392, 92], [420, 92], [420, 86], [444, 86], [444, 92], [468, 92], [468, 97], [486, 97], [486, 92], [502, 92],
      [502, 118], [509, 118], [509, 146], [502, 146], [502, 176], [470, 176], [470, 182], [446, 182], [446, 176], [392, 176],
      [392, 150], [397, 150], [397, 128], [392, 128],
    ],
    result: [[392, 92], [502, 92], [502, 176], [392, 176]],
  },
  { id: "house-ne", change: "kept", outline: [[524, 96], [600, 96], [600, 150], [572, 150], [572, 170], [540, 170], [540, 150], [524, 150]] },
  { id: "shed-ne", change: "removed", outline: [[582, 160], [604, 160], [604, 180], [582, 180]] },
  // South-west quarter
  { id: "house-sw", change: "kept", outline: [[118, 236], [196, 236], [196, 300], [118, 300]] },
  { id: "garage-sw", change: "removed", outline: [[206, 272], [230, 272], [230, 296], [206, 296]] },
  {
    id: "wing-sw", change: "simplified",
    outline: [
      [250, 232], [270, 232], [270, 227], [290, 227], [290, 232], [334, 232], [334, 252], [340, 252], [340, 272], [334, 272],
      [334, 292], [329, 292], [329, 306], [334, 306], [334, 320], [322, 320], [322, 325], [306, 325], [306, 320], [292, 320],
      [292, 290], [250, 290], [250, 270], [244, 270], [244, 252], [250, 252],
    ],
    result: [[250, 232], [334, 232], [334, 320], [292, 320], [292, 290], [250, 290]],
  },
  // South-east quarter
  {
    id: "pair-se", change: "merged",
    parts: [
      [[392, 236], [452, 236], [452, 312], [392, 312]],
      [[460, 236], [520, 236], [520, 290], [460, 290]],
    ],
    bridge: [[452, 236], [460, 236], [460, 290], [452, 290]],
    result: [[392, 236], [520, 236], [520, 290], [452, 290], [452, 312], [392, 312]],
  },
  { id: "house-se", change: "kept", outline: [[540, 240], [604, 240], [604, 318], [572, 318], [572, 284], [540, 284]] },
  { id: "shed-se", change: "removed", outline: [[536, 296], [558, 296], [558, 316], [536, 316]] },
];

/** The footprints of the original side, one outline each. */
export const originalFootprints: readonly { id: string; outline: readonly XY[] }[] = features.flatMap((feature) =>
  feature.change === "merged"
    ? feature.parts.map((outline, index) => ({ id: `${feature.id}-${index + 1}`, outline }))
    : [{ id: feature.id, outline: feature.outline }]);

/** The footprints of the generalized side, with what happened to each. A removed one is still listed, to be drawn dashed. */
export const generalizedFootprints: readonly { id: string; change: Change; outline: readonly XY[] }[] = features.map((feature) => ({
  id: feature.id,
  change: feature.change,
  outline: feature.change === "kept" || feature.change === "removed" ? feature.outline : feature.result,
}));

const corners = (outlines: readonly (readonly XY[])[]) => outlines.reduce((sum, outline) => sum + outline.length, 0);
const remaining = generalizedFootprints.filter((footprint) => footprint.change !== "removed");

/** Counts read from the geometry above. The figure's text is filled with them, so the two cannot drift apart. */
export const splitCounts = {
  footprintsBefore: originalFootprints.length,
  footprintsAfter: remaining.length,
  cornersBefore: corners(originalFootprints.map((footprint) => footprint.outline)),
  cornersAfter: corners(remaining.map((footprint) => footprint.outline)),
  removed: features.filter((feature) => feature.change === "removed").length,
  simplified: features.filter((feature) => feature.change === "simplified").length,
  merged: features.filter((feature) => feature.change === "merged").length,
  kept: features.filter((feature) => feature.change === "kept").length,
} as const;

/** Area of the largest footprint that is removed: every footprint that stays is larger. */
export const largestRemovedArea = Math.max(...features.filter((feature) => feature.change === "removed").map((feature) => polygonArea(feature.outline)));

/** Streets and lot lines: context only. They run past the frame so the turn shows no ends. */
export const blockStreets = "M-120 196H840M-120 214H840M352 -120V196M370 -120V196M352 214V520M370 214V520";
export const blockLots = "M-120 70H352M370 70H840M-120 338H352M370 338H840";

/** The block is turned like the street of the first example, about the same centre. */
export const blockTurn = `rotate(${NL2MAP_ROTATION} ${NL2MAP_ROTATION_CENTRE[0]} ${NL2MAP_ROTATION_CENTRE[1]})`;

/** A corner of the block where it is drawn on the stage. */
export const onStage = (point: XY): XY => rotate(point, NL2MAP_ROTATION, NL2MAP_ROTATION_CENTRE);

export const originalPaths = originalFootprints.map((footprint) => ({ id: footprint.id, d: polygonPath(footprint.outline) }));
export const generalizedPaths = generalizedFootprints.map((footprint) => ({ id: footprint.id, change: footprint.change, d: polygonPath(footprint.outline) }));

/** Where the divider starts: the middle of the drawing. */
export const SPLIT_START = 0.5;
/** The divider keeps this share of the width on either side, so its handle never leaves the drawing. */
export const SPLIT_EDGE = 0.03;

/** The divider's place as a share of the drawing's width, kept inside the drawing. `share` runs from 0 to 1 over the divider's range. */
export const clampSplit = (share: number) => SPLIT_EDGE + clampProgress(share) * (1 - 2 * SPLIT_EDGE);

/** The share at which the divider stands at a place of the drawing's width: the inverse of `clampSplit`. */
export const splitShareAt = (place: number) => clampProgress((place - SPLIT_EDGE) / (1 - 2 * SPLIT_EDGE));

/**
 * The drawing with its divider at `share` of the width, from 0 (all of it
 * generalized) to 1 (all of it original). The original lies left of the
 * divider and the generalized map right of it; each name gives way when its
 * side becomes too narrow for it.
 */
export function splitModel(share: number): SceneFrame {
  const at = clampSplit(share);
  const x = round(at * SPLIT_SIZE.width);
  return {
    "clip-original": { width: x },
    "clip-generalized": { x, width: round(SPLIT_SIZE.width - x) },
    divider: { transform: `translate(${x} 0)` },
    "label-original": { opacity: span(at, 0.16, 0.26) },
    "label-generalized": { opacity: 1 - span(at, 0.74, 0.84) },
  };
}

/** The share of the drawing that shows the generalized map, in whole percent: the value a slider reports. */
export const generalizedPercent = (share: number) => Math.round((1 - clampProgress(share)) * 100);
