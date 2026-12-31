import { polygonPath, linePath } from "../../geometry/polygon.ts";
import { leg, type NodeFrame, type SceneModel } from "../progress.ts";
import { GRID, building, cellsAlong, precisionCases, street, undecided, type PrecisionCase } from "./precision.data.ts";

export type CaseId = PrecisionCase["id"];

export const gridPath = [
  ...Array.from({ length: GRID.columns + 1 }, (_, index) => `M${GRID.left + index * GRID.size} ${GRID.top}v${GRID.rows * GRID.height}`),
  ...Array.from({ length: GRID.rows + 1 }, (_, index) => `M${GRID.left} ${GRID.top + index * GRID.height}h${GRID.columns * GRID.size}`),
].join("");
const cellPath = (name: string) => {
  const [column, row] = [name.charCodeAt(0) - 65, Number(name.slice(1)) - 1];
  return `M${GRID.left + column * GRID.size} ${GRID.top + row * GRID.height}h${GRID.size}v${GRID.height}h${-GRID.size}Z`;
};
export const cellsPath = (names: readonly string[]) => names.map(cellPath).join("");
export const buildingPath = polygonPath(building);
export const streetPath = linePath(street);
export const streetCellsPath = cellsPath(cellsAlong(street));
export const undecidedPath = undecided.map((outline) => polygonPath(outline)).join("");

/** The records each stop shows. The last one sets the two without a candidate beside each other. */
export const shownAt: readonly (readonly CaseId[])[] = [["building"], ["street"], ["undecided"], ["empty", "unsearched"]];

/** Stops: a confirmed building, a confirmed street, a withheld point, the two records without a candidate. */
export const precisionModel = (byHand: CaseId | null = null): SceneModel => (progress) => {
  // A record is shown or it is not: between two of them there is nothing to see half of.
  const stop = [0, 1, 2].filter((index) => leg(progress, index as 0 | 1 | 2) >= 0.5).length;
  const shown = byHand === null ? shownAt[stop] : [byHand];
  const frame: Record<string, NodeFrame> = {};
  precisionCases.forEach(({ id }) => {
    const isShown = shown.includes(id);
    frame[`case-${id}`] = { "data-chosen": isShown ? "yes" : "no" };
    frame[`map-${id}`] = { opacity: isShown ? 1 : 0 };
  });
  frame["map-nothing"] = { opacity: shown.includes("empty") || shown.includes("unsearched") ? 1 : 0 };
  return frame;
};
