import { leg, span, type SceneModel } from "../progress.ts";
import { VALLEY_SIZE } from "./valley.geometry.ts";

// 2C. One map, two layers, and a divider. Only the divider moves: the scenario
// layer is clipped at it and the base map is drawn everywhere. The visitor
// moves the divider: by dragging it, with a slider for the keyboard, or with the step buttons.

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

/**
 * The progress at which the divider stands at `share` of the map's width: the
 * inverse of `dividerAt`, for a divider that is dragged. A place at or beyond
 * an end of the divider's range gives the first or the last step. In between,
 * the divider rests for a moment at every stop, and of the values that put it
 * there this returns the first.
 */
export function progressAtDivider(share: number): number {
  // At either end of its range the divider is at the first or the last step itself.
  if (share <= DIVIDER_STOPS[0]) return 0;
  if (share >= DIVIDER_STOPS[3]) return 1;
  const target = share * VALLEY_SIZE.width;
  let low = 0;
  let high = 1;
  // dividerAt never decreases, so halving the interval closes in on the first value that reaches the place.
  for (let step = 0; step < 30; step += 1) {
    const middle = (low + high) / 2;
    if (dividerAt(middle) >= target) high = middle;
    else low = middle;
  }
  return high;
}

/** The stop the layer comparison goes to when it first comes into view: the split, with both layers on show. */
export const COMPARE_OPENING_STOP = 2;

/** Stops: base map, move the divider, hold the split, scenario layer. */
export const compareModel: SceneModel = (progress) => {
  const x = dividerAt(progress);
  const share = x / VALLEY_SIZE.width;
  return {
    reveal: { width: x },
    shown: { text: String(Math.round(share * 100)) },
    divider: { transform: `translate(${Math.round(x * 100) / 100} 0)` },
    // Each label sits on its own side of the divider and gives way when its side gets too narrow for it.
    "label-scenario": { "--x": (x - 22) / 7.2, "--y": 8, opacity: span(share, 0.24, 0.34) },
    "label-base": { "--x": (x + 22) / 7.2, "--y": 8, opacity: 1 - span(share, 0.68, 0.78) },
  };
};
