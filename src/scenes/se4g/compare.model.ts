import { leg, span, type SceneModel } from "../progress.ts";
import { VALLEY_SIZE } from "./valley.geometry.ts";

// 2C. One map, two layers, and a divider. Only the divider moves: the scenario
// layer is clipped at it and the base map is drawn everywhere.

/** Divider position at the four stops, as a share of the map's width. */
// At the third stop the divider cuts the extent in two, so it is plain that the layer is clipped there.
export const DIVIDER_STOPS = [0.08, 0.34, 0.47, 0.92] as const;

export function dividerAt(progress: number): number {
  const [first, second, third, fourth] = DIVIDER_STOPS;
  const share = first
    + (second - first) * leg(progress, 0)
    + (third - second) * leg(progress, 1)
    + (fourth - third) * leg(progress, 2);
  return share * VALLEY_SIZE.width;
}

/** Stops: base map, move the divider, hold the split, scenario layer. */
export const compareModel: SceneModel = (progress) => {
  const x = dividerAt(progress);
  const share = x / VALLEY_SIZE.width;
  return {
    reveal: { width: x },
    divider: { transform: `translate(${Math.round(x * 100) / 100} 0)` },
    // Each label sits on its own side of the divider and gives way when its side gets too narrow for it.
    "label-scenario": { "--x": (x - 22) / 7.2, "--y": 8, opacity: span(share, 0.24, 0.34) },
    "label-base": { "--x": (x + 22) / 7.2, "--y": 8, opacity: 1 - span(share, 0.68, 0.78) },
  };
};
