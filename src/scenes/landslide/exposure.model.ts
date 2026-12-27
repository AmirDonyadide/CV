import { linePath, type XY } from "../../geometry/polygon.ts";
import { leg, type SceneModel } from "../progress.ts";
import { contours, exposedSettlements, settlements, susceptibleZone } from "./terrain.geometry.ts";

// 3C. The same terrain in plan view, the zone where the illustrative score is
// higher, and the settlements. Exposure here means only this: which
// settlements lie inside the zone.

export const MAP = { x: 60, y: 28, width: 600, height: 344 } as const;
export const toMap = ([u, v]: XY): XY => [MAP.x + MAP.width * u, MAP.y + MAP.height * v];

const mapLines = (lines: readonly XY[][]) => lines.map((line) => linePath(line.map(toMap))).join("");
/** Every second contour is drawn a little stronger, as in the profile example. */
export const contourPaths = {
  index: contours.filter((_, index) => index % 2 === 0).map((item) => mapLines(item.lines)).join(""),
  intermediate: contours.filter((_, index) => index % 2 === 1).map((item) => mapLines(item.lines)).join(""),
};
export const zonePath = susceptibleZone.map((loop) => `${linePath(loop.map(toMap))}Z`).join("");

export const settlementMarks = settlements.map((item) => ({
  id: item.id,
  at: toMap(item.at),
  exposed: exposedSettlements.includes(item.id),
}));

export const exposureCounts = { n: exposedSettlements.length, total: settlements.length };

/** Stops: the same terrain, reveal the susceptible zone, overlay settlements, mark the overlap. */
export const exposureModel: SceneModel = (progress) => {
  const zone = leg(progress, 0);
  const places = leg(progress, 1);
  const overlap = leg(progress, 2);
  return {
    zone: { opacity: zone },
    settlements: { opacity: places },
    exposed: { opacity: overlap },
    "key-zone": { opacity: 0.35 + 0.65 * zone },
    "key-settlement": { opacity: 0.35 + 0.65 * places },
    "key-exposed": { opacity: 0.35 + 0.65 * overlap },
    count: { opacity: overlap },
  };
};
