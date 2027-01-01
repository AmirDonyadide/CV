// How a scroll position becomes the progress of a scene. Everything here is
// plain arithmetic on measured boxes, so it can be tested without a browser.
//
// A "track" is a tall block with one part that is held in view (a sticky
// element) while the rest of the block scrolls past it. The distance the page
// scrolls during the hold is the track's travel, and a scene bound to the track
// plays over that travel. Where the held part does not fit the window, nothing
// is held and the scene plays while its figure crosses the window instead.

const clamp = (value: number) => (Number.isNaN(value) ? 0 : Math.min(1, Math.max(0, value)));

/** A track as measured now. `top` is relative to the top of the window; the rest are lengths in pixels. */
export interface TrackMetrics {
  /** Top edge of the track, from the top of the window. */
  top: number;
  /** Height of the whole track. */
  height: number;
  /** Height of the part that is held in view. */
  held: number;
  /** Where the held part stays, from the top of the window. */
  holdAt: number;
}

/** The distance the page scrolls while the held part stays in place. */
export const trackTravel = (track: TrackMetrics) => Math.max(0, track.height - track.held);

/**
 * How far a track has been scrolled through: 0 until its held part reaches the
 * place it stays at, 1 once the end of the track takes it away again.
 */
export function heldProgress(track: TrackMetrics): number {
  const travel = trackTravel(track);
  if (travel === 0) return track.top <= track.holdAt ? 1 : 0;
  return clamp((track.holdAt - track.top) / travel);
}

/**
 * The same progress, read from where the held part stands inside its track now.
 * The browser moves a held part down its track while it holds it: from the
 * track's top edge to its end. Nothing has to be known about where it is held.
 */
export function stuckProgress(trackTop: number, trackHeight: number, heldTop: number, heldHeight: number): number {
  const travel = trackHeight - heldHeight;
  return travel > 0 ? clamp((heldTop - trackTop) / travel) : 0;
}

/** How far a held part has come up to the place it is held at: 0 from `approach` pixels below that place on down, 1 once it is there. */
export function risenProgress({ top, holdAt }: Pick<TrackMetrics, "top" | "holdAt">, approach: number): number {
  return approach > 0 ? clamp((holdAt + approach - top) / approach) : top <= holdAt ? 1 : 0;
}

/** The page scroll offset at which a track shows `progress`. `pageTop` is the track's top edge in the page. */
export function heldScrollOffset(pageTop: number, track: Pick<TrackMetrics, "height" | "held" | "holdAt">, progress: number): number {
  return pageTop - track.holdAt + clamp(progress) * Math.max(0, track.height - track.held);
}

/**
 * A track's progress where its stretch of scroll begins before its held part
 * has reached the place it stays at: `approach` pixels earlier, while that
 * part is still coming up the window. 0 until then, 1 once the end of the
 * track takes the held part away. Without an approach it is `heldProgress`.
 */
export function approachedProgress(track: TrackMetrics, approach: number): number {
  const lead = Math.max(0, approach) || 0;
  const length = trackTravel(track) + lead;
  if (length === 0) return track.top <= track.holdAt ? 1 : 0;
  return clamp((track.holdAt + lead - track.top) / length);
}

/** The page scroll offset at which such a track shows `progress`: the inverse of `approachedProgress`. */
export function approachedScrollOffset(
  pageTop: number, track: Pick<TrackMetrics, "height" | "held" | "holdAt">, approach: number, progress: number,
): number {
  const lead = Math.max(0, approach) || 0;
  return pageTop - track.holdAt - lead + clamp(progress) * (Math.max(0, track.height - track.held) + lead);
}

/** A passing figure normally plays between 66% and 10% of the viewport.
 * In a short window a tall prompt can put the drawing below the fold there.
 * Wait for its centre to enter, keeping the same distance for the animation. */
export function passingLines(height: number, drawingCentre: number) {
  const enter = Math.min(0.66 * height, height - drawingCentre);
  return { enter, leave: enter - 0.56 * height };
}

/**
 * Progress of a figure that is not held: 0 while its top edge is below the
 * line `enter`, 1 once it has risen to the line `leave`. Both lines are
 * measured from the top of the window, and `enter` lies below `leave`.
 */
export function passingProgress(top: number, enter: number, leave: number): number {
  if (!(enter > leave)) return top <= leave ? 1 : 0;
  return clamp((enter - top) / (enter - leave));
}

/** The page scroll offset at which a passing figure shows `progress`. */
export function passingScrollOffset(pageTop: number, enter: number, leave: number, progress: number): number {
  return pageTop - enter + clamp(progress) * Math.max(0, enter - leave);
}

/**
 * Share of a scene's stretch of scroll in which it plays. It rests on its last
 * state for the remainder, so a result is on screen for a moment before the
 * page moves on.
 */
export const PLAY_SHARE = 0.84;

/** A scene's progress from the progress of its stretch: it plays first and then rests on its last state. */
export const playedProgress = (stretch: number, share = PLAY_SHARE) => clamp(clamp(stretch) / share);

/** The progress of a stretch at which its scene shows `progress`: the inverse of `playedProgress`. */
export const stretchProgress = (progress: number, share = PLAY_SHARE) => clamp(progress) * share;

/**
 * A scene that waits, plays and rests inside its stretch of scroll: it keeps
 * its first state until the stretch has reached `from`, has its last at `to`,
 * and rests on it for the remainder. Both are shares of the stretch.
 */
export const windowedProgress = (stretch: number, from: number, to: number) =>
  to > from ? clamp((clamp(stretch) - from) / (to - from)) : clamp(stretch) >= to ? 1 : 0;

/** The progress of a stretch at which such a scene shows `progress`: the inverse of `windowedProgress`. */
export const windowedStretch = (progress: number, from: number, to: number) => from + clamp(progress) * Math.max(0, to - from);

/**
 * One track shared by several scenes that play one after another. Returns the
 * progress of every scene: those before the one in play are finished, those
 * after it have not started.
 */
export function sharedProgress(track: number, count: number): number[] {
  const scenes = Math.max(1, Math.floor(count));
  const position = clamp(track) * scenes;
  return Array.from({ length: scenes }, (_, index) => playedProgress(position - index));
}

/**
 * Which scene of a shared track is in play. A track that stands at the very
 * start of a scene's stretch is in that scene, also where its measured progress
 * is short of it by a rounding error.
 */
export const sharedIndex = (track: number, count: number) =>
  Math.min(Math.max(1, Math.floor(count)) - 1, Math.floor(clamp(track) * Math.max(1, Math.floor(count)) + 1e-9));

/** The progress of a shared track at which scene `index` of `count` shows `progress`. */
export const sharedTrackProgress = (index: number, count: number, progress: number) =>
  clamp((index + stretchProgress(progress)) / Math.max(1, Math.floor(count)));

/**
 * Whether a part can be held in view: it has to fit the window with a margin
 * above and below. A part that does not fit is left in the flow of the page.
 */
export const fitsWindow = (partHeight: number, windowHeight: number, margin: number) =>
  partHeight > 0 && partHeight + 2 * margin <= windowHeight;

/**
 * One step of a value that follows a target: it closes a fixed share of the gap
 * in every `settle` seconds, whatever the frame rate. `elapsed` is in seconds.
 * Used to carry a scene from one wheel notch to the next without a jump.
 */
export function followStep(value: number, target: number, elapsed: number, settle: number): number {
  if (!(settle > 0) || !(elapsed > 0)) return elapsed > 0 ? target : value;
  // After `settle` seconds about 95 % of the gap is closed.
  const share = 1 - Math.exp((-3 * elapsed) / settle);
  const next = value + (target - value) * share;
  return Math.abs(target - next) < 0.0004 ? target : next;
}
