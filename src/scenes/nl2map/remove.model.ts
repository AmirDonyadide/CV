import { polygonArea, polygonPath, type XY } from "../../geometry/polygon.ts";
import { arriving, leaving, leg, type SceneModel } from "../progress.ts";

// 1A. Three houses and one detached garage on an invented street. Nothing here
// is traced from a real map. The whole map is turned a few degrees, as a street
// rarely runs along the sheet edge.

export const NL2MAP_ROTATION = -7;
export const NL2MAP_ROTATION_CENTRE: XY = [360, 205];

/** The three main buildings. Each has its own outline: an L, a block with a bay, and a U. */
export const houses: readonly { id: string; outline: readonly XY[] }[] = [
  { id: "house-l", outline: [[96, 118], [212, 118], [212, 188], [170, 188], [170, 246], [96, 246]] },
  { id: "house-bay", outline: [[300, 112], [414, 112], [414, 184], [372, 184], [372, 204], [322, 204], [322, 184], [300, 184]] },
  { id: "house-u", outline: [[506, 104], [640, 104], [640, 226], [598, 226], [598, 158], [548, 158], [548, 226], [506, 226]] },
];

/** The garage the example removes. It is designated by hand, not picked by a rule. */
export const garage: readonly XY[] = [[392, 236], [436, 236], [436, 270], [392, 270]];

/** The house the garage belongs to, and the short line that ties the two together. */
export const garageOwner = "house-bay";
export const garageLink: readonly XY[] = [[372, 204], [392, 236]];

const GAP = 7;
const ARM = 9;
/** Corner brackets around the garage: the second cue beside the amber colour. */
export const garageBrackets = (() => {
  const [[x1, y1], , [x2, y2]] = garage;
  const left = x1 - GAP, top = y1 - GAP, right = x2 + GAP, bottom = y2 + GAP;
  return [
    `M${left} ${top + ARM}V${top}H${left + ARM}`,
    `M${right - ARM} ${top}H${right}V${top + ARM}`,
    `M${right} ${bottom - ARM}V${bottom}H${right - ARM}`,
    `M${left + ARM} ${bottom}H${left}V${bottom - ARM}`,
  ].join("");
})();

/** Street edges and lot lines: context only. They run past the frame so the turn shows no ends. */
export const streetLines = "M-80 316H800M-80 344H800M244 -80V316M268 -80V316";
export const lotLines = "M-80 64H244M268 64H800M468 64V316";

export const housePaths = houses.map((house) => ({ id: house.id, d: polygonPath(house.outline) }));
export const garagePath = polygonPath(garage);

/** What the removal takes from the drawn building area, in percent: below zero. */
export const removedAreaChange = (() => {
  const before = [...houses.map((house) => house.outline), garage].reduce((sum, outline) => sum + polygonArea(outline), 0);
  return (-polygonArea(garage) / before) * 100;
})();

/** Progress of the Projects page preview: the result, with the removed outline still dashed in. */
export const REMOVE_PREVIEW_PROGRESS = 1;

/**
 * Stops: four footprints, read the instruction, mark the target, apply the
 * removal. The frame holds only the garage and the text around the map; the
 * three houses are never painted, so they cannot move.
 */
export const removeModel: SceneModel = (progress) => {
  const read = leg(progress, 0);
  const mark = leg(progress, 1);
  const apply = leg(progress, 2);
  return {
    // The placeholder is gone before the instruction stands in its place.
    placeholder: { opacity: leaving(read) },
    prompt: { opacity: arriving(read) },
    operation: { opacity: mark },
    garage: { opacity: 1 - apply },
    target: { opacity: mark * (1 - apply) },
    ghost: { opacity: apply },
    "count-before": { opacity: leaving(apply) },
    "count-after": { opacity: arriving(apply) },
    "key-target": { "--lit": mark * (1 - apply) },
    "key-removed": { "--lit": apply },
  };
};
