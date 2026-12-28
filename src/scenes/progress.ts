/**
 * Every scene is a pure function of one progress value in [0, 1]. Its four
 * named stops sit at these positions, so a scene can be stepped, scrubbed or
 * reversed without any state of its own.
 */
export const SCENE_STOPS = [0, 1 / 3, 2 / 3, 1] as const;

export type StopIndex = 0 | 1 | 2 | 3;

/** Progress clamped to [0, 1]; a value that is not a number counts as 0. */
export const clampProgress = (value: number) =>
  Number.isNaN(value) ? 0 : Math.min(1, Math.max(0, value));

/** The stop nearest to a progress value. */
export const nearestStop = (progress: number) => Math.round(clampProgress(progress) * 3) as StopIndex;

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Eased share of the way through [from, to]: 0 before it, 1 after it. */
export const span = (progress: number, from: number, to: number) =>
  smooth(Math.min(1, Math.max(0, (progress - from) / (to - from))));

/**
 * The move between two neighbouring stops: `leg(p, 0)` runs from the first
 * stop to the second, `leg(p, 2)` from the third to the last. Each leg starts
 * a little after its stop and ends a little before the next one, so a scene
 * rests at every stop.
 */
export const leg = (progress: number, index: 0 | 1 | 2) => span(progress, index / 3 + 0.03, (index + 1) / 3 - 0.03);

export const mix = (from: number, to: number, t: number) => from + (to - from) * t;

/**
 * Two texts that stand in the same place, one giving way to the other (a
 * placeholder and what is typed over it, two headings, two counts). Faded
 * across each other, both are half there in the middle of the move and neither
 * can be read. So the first is gone by the middle, and the second comes after
 * it. `share` is how far the move is, from 0 to 1.
 */
export const leaving = (share: number) => Math.min(1, Math.max(0, 1 - 2 * share));
export const arriving = (share: number) => Math.min(1, Math.max(0, 2 * share - 1));

/** Rounded for SVG attributes: two decimals are below a device pixel at every size the scenes are shown. */
export const round = (value: number) => Math.round(value * 100) / 100;

/**
 * A line that is drawn on carries `pathLength="1"` and the dash pattern
 * DRAW_DASH_ARRAY. Scene strokes keep their width at every size, and a browser
 * then lays dashes out in screen pixels while it still scales them by the
 * path's length in drawing units, so a dash of exactly one path length ends
 * early on a small drawing and stops short on a large one. A dash and a gap of
 * several path lengths are safe at both ends: the line is hidden at 0 and
 * complete at 1 on any stage up to DRAW_DASH times the drawing's own width.
 */
export const DRAW_DASH = 3;
export const DRAW_DASH_ARRAY = `${DRAW_DASH} ${DRAW_DASH}`;
/** Dash offset of a drawn-on line at a share of its reveal. The cube keeps the line growing through most of the move at any size. */
export const drawOffset = (share: number) => round(DRAW_DASH * (1 - share ** 3));

/** Attribute values of one painted node. `opacity`, `text` and custom properties are applied as such. */
export type NodeFrame = Readonly<Record<string, string | number>>;

/** What a scene looks like at one progress value: attribute values by node key. */
export type SceneFrame = Readonly<Record<string, NodeFrame>>;

/** A scene's model: the frame for any progress value. */
export type SceneModel = (progress: number) => SceneFrame;
