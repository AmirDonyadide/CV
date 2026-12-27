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

/** The page scroll offset at which a track shows `progress`. `pageTop` is the track's top edge in the page. */
export function heldScrollOffset(pageTop: number, track: Pick<TrackMetrics, "height" | "held" | "holdAt">, progress: number): number {
  return pageTop - track.holdAt + clamp(progress) * Math.max(0, track.height - track.held);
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
 * Of several tracks that follow one another, the one in play: the first whose
 * held part has not been taken away yet. After the last one it stays the last.
 */
export function currentTrack(tracks: readonly TrackMetrics[]): number {
  const index = tracks.findIndex((track) => track.top + track.height > track.holdAt + track.held);
  return index === -1 ? Math.max(0, tracks.length - 1) : index;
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
