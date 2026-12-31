import { arrowPath } from "../../geometry/geometry.ts";
import { polygonArea, polygonPath, type XY } from "../../geometry/polygon.ts";
import { arriving, leaving, leg, type SceneModel } from "../progress.ts";

// 1C. Two buildings whose facing walls are the same length and a narrow gap
// apart. Merging bridges the gap between those two walls: the result is one
// outline, with no wall left inside it.

export const leftBuilding: readonly XY[] = [[150, 130], [292, 130], [292, 160], [338, 160], [338, 290], [150, 290]];
export const rightBuilding: readonly XY[] = [[356, 160], [420, 160], [420, 118], [560, 118], [560, 290], [356, 290]];

/** The strip between the two facing walls. */
export const gap: readonly XY[] = [[338, 160], [356, 160], [356, 290], [338, 290]];

/**
 * The merged footprint: both outlines, walked once, with the two facing walls
 * left out and the ends of the gap joined.
 */
export const mergedFootprint: readonly XY[] = [
  [150, 130], [292, 130], [292, 160], [420, 160], [420, 118], [560, 118], [560, 290], [150, 290],
];

export const leftPath = polygonPath(leftBuilding);
export const rightPath = polygonPath(rightBuilding);
export const gapPath = polygonPath(gap);
export const mergedPath = polygonPath(mergedFootprint);

/** What bridging the gap adds to the drawn building area, in percent. */
export const mergedAreaChange = (polygonArea(gap) / (polygonArea(leftBuilding) + polygonArea(rightBuilding))) * 100;

/** Two arrows that close on the gap from either side. */
export const gapArrows = [
  arrowPath({ start: { x: 296, y: 225 }, end: { x: 330, y: 225 } }, 7, 4),
  arrowPath({ start: { x: 398, y: 225 }, end: { x: 364, y: 225 } }, 7, 4),
].join("");

/** Stops: two buildings, read the instruction, inspect the gap, one footprint. */
export const aggregateModel: SceneModel = (progress) => {
  const read = leg(progress, 0);
  const mark = leg(progress, 1);
  const apply = leg(progress, 2);
  return {
    // The placeholder is gone before the instruction stands in its place.
    placeholder: { opacity: leaving(read) },
    prompt: { opacity: arriving(read) },
    operation: { opacity: mark },
    pair: { opacity: 1 - apply },
    gap: { opacity: mark * (1 - apply) },
    merged: { opacity: apply },
    "count-before": { opacity: leaving(apply) },
    "count-after": { opacity: arriving(apply) },
    "key-gap": { "--lit": mark * (1 - apply) },
    "key-merged": { "--lit": apply },
  };
};
