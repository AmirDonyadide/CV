import { polylineArrowPath } from "../../geometry/geometry.ts";
import { drawOffset, leg, type SceneModel } from "../progress.ts";
import { municipality, onStage, type ValleyView } from "./valley.geometry.ts";

// 2B. A municipality on the map, an indicator panel beside it, and one row
// that lights up together with its buildings. The panel holds no values.

/** The map fills the left part of the stage; the panel stands to its right. */
export const MAP_WINDOW = { x: 0, y: 0, width: 408, height: 420 } as const;
export const mapView: ValleyView = { focus: [392, 224], scale: 1.02 };
export const mapCentre = [MAP_WINDOW.width / 2, MAP_WINDOW.height / 2] as const;

export const PANEL = { x: 440, y: 104, width: 264, rowHeight: 74, rowGap: 18 } as const;
/** The panel's heading ends this far above its first row. */
export const PANEL_HEADING_GAP = 10;
export const panelRows = (["population", "buildings", "business"] as const).map((id, index) => ({
  id,
  x: PANEL.x,
  y: PANEL.y + index * (PANEL.rowHeight + PANEL.rowGap),
  width: PANEL.width,
  height: PANEL.rowHeight,
}));

/** Three scenario cells per row: low, medium, high. They carry no values. */
export const scenarioCells = (row: { x: number; y: number; height: number }) =>
  [0, 1, 2].map((index) => ({ x: row.x + 16 + index * 26, y: row.y + row.height - 30, size: 16 }));

/** From the municipality's eastern corner to the panel, with one elbow. */
export const connector = (() => {
  const [startX, startY] = onStage(municipality[3], mapView, mapCentre);
  const end = { x: PANEL.x - 6, y: PANEL.y - PANEL_HEADING_GAP - 9 };
  const elbowX = MAP_WINDOW.width + 12;
  return polylineArrowPath([
    { x: Math.round(startX), y: Math.round(startY) },
    { x: elbowX, y: Math.round(startY) },
    { x: elbowX, y: end.y },
    end,
  ], 7, 4);
})();

/** Progress of the homepage preview: the row and its buildings, linked. */
export const INDICATOR_PREVIEW_PROGRESS = 1;

/** Stops: the same valley, select a municipality, read its indicators, link row and buildings. */
export const indicatorModel: SceneModel = (progress) => {
  const select = leg(progress, 0);
  const read = leg(progress, 1);
  const link = leg(progress, 2);
  return {
    selection: { opacity: select },
    // Both headings stand in the same place above the rows; one gives way to the other.
    "panel-idle": { opacity: 1 - select },
    "panel-title": { opacity: select },
    connector: { "stroke-dashoffset": drawOffset(read), opacity: read > 0 ? 1 : 0 },
    rows: { opacity: 0.3 + 0.7 * read },
    "row-linked": { opacity: link },
    linked: { opacity: link },
    "key-selection": { opacity: 0.35 + 0.65 * select },
    "key-linked": { opacity: 0.35 + 0.65 * link },
  };
};
