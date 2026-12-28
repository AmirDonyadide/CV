import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PLAY_SHARE, approachedProgress, approachedScrollOffset, currentTrack, fitsWindow, followStep, heldProgress, heldScrollOffset,
  passingProgress, stuckProgress, passingScrollOffset, playedProgress, sharedIndex, sharedProgress, sharedTrackProgress,
  stretchProgress, trackTravel, windowedProgress, windowedStretch,
  type TrackMetrics,
} from "./scrollTrack.ts";

const near = (actual: number, expected: number, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not ${expected}`);

/** A track 1400 px tall whose held part is 600 px and stays 100 px below the top of the window. */
const track = (top: number, extra: Partial<TrackMetrics> = {}): TrackMetrics => ({ top, height: 1400, held: 600, holdAt: 100, ...extra });
/** Three tracks of 700 px, one under the other; held parts of 240 px stay at 120 px. */
const row = (scrolled: number): TrackMetrics[] =>
  [0, 1, 2].map((index) => ({ top: 400 + index * 700 - scrolled, height: 700, held: 240, holdAt: 120 }));

test("a track plays only while its held part stays in place", () => {
  assert.equal(trackTravel(track(0)), 800);
  // Above the place it stays at, nothing has played; the hold starts exactly there.
  assert.equal(heldProgress(track(900)), 0);
  assert.equal(heldProgress(track(100)), 0);
  near(heldProgress(track(-300)), 0.5);
  // The end of the track reaches the end of the held part: the hold is over.
  assert.equal(heldProgress(track(-700)), 1);
  assert.equal(heldProgress(track(-5000)), 1);

  // Progress never runs backwards while the page scrolls down.
  let last = 0;
  for (let top = 1200; top >= -1200; top -= 37) {
    const value = heldProgress(track(top));
    assert.ok(value >= last && value >= 0 && value <= 1);
    last = value;
  }
  assert.equal(last, 1);
});

/** Where the browser puts a held part: at its place, and inside its track (first at the track's top edge, last at its end). */
const stands = (item: TrackMetrics) => Math.min(item.top + trackTravel(item), Math.max(item.top, item.holdAt));

test("where the held part stands in its track gives the same progress", () => {
  for (let top = 1200; top >= -1200; top -= 37) {
    const item = track(top);
    near(stuckProgress(item.top, item.height, stands(item), item.held), heldProgress(item));
  }
  assert.equal(stuckProgress(900, 1400, 900, 600), 0, "not reached: the part is at the top of its track");
  assert.equal(stuckProgress(-700, 1400, 100, 600), 1, "the end of the track has reached the part");
  assert.equal(stuckProgress(0, 600, 0, 600), 0, "a track without travel plays nothing");
  assert.equal(stuckProgress(Number.NaN, 1400, 100, 600), 0);
});

test("a track without travel is either not reached or done", () => {
  const flat = (top: number) => track(top, { height: 600 });
  assert.equal(trackTravel(flat(0)), 0);
  assert.equal(heldProgress(flat(400)), 0);
  assert.equal(heldProgress(flat(100)), 1);
  assert.equal(heldProgress(track(Number.NaN)), 0);
});

test("the scroll offset of a progress value leads back to that value", () => {
  const pageTop = 5200;
  for (const progress of [0, 0.25, 1 / 3, 0.5, 2 / 3, 1]) {
    const offset = heldScrollOffset(pageTop, track(0), progress);
    // At that offset the track's top edge is this far from the top of the window.
    near(heldProgress(track(pageTop - offset)), progress);
  }
  assert.equal(heldScrollOffset(pageTop, track(0), 0), 5100, "the hold begins when the track is 100 px below the window top");
  assert.equal(heldScrollOffset(pageTop, track(0), 7), heldScrollOffset(pageTop, track(0), 1), "progress is clamped");
});

test("a figure that is not held plays between two lines of the window", () => {
  assert.equal(passingProgress(700, 560, 100), 0);
  assert.equal(passingProgress(560, 560, 100), 0);
  near(passingProgress(330, 560, 100), 0.5);
  assert.equal(passingProgress(100, 560, 100), 1);
  assert.equal(passingProgress(-400, 560, 100), 1);
  // Lines in the wrong order do not divide by zero or run backwards.
  assert.equal(passingProgress(300, 100, 100), 0);
  assert.equal(passingProgress(90, 100, 100), 1);

  for (const progress of [0, 0.3, 1]) {
    const offset = passingScrollOffset(4000, 560, 100, progress);
    near(passingProgress(4000 - offset, 560, 100), progress);
  }
});

test("of several tracks in a row, the first that still holds is the one in play", () => {
  assert.equal(currentTrack(row(0)), 0);
  assert.equal(currentTrack(row(280)), 0, "the first is in play while it arrives");
  // The first lets go when its end reaches the end of its held part: 400 + 700 - scrolled = 360.
  assert.equal(currentTrack(row(739)), 0);
  assert.equal(currentTrack(row(740)), 1);
  assert.equal(currentTrack(row(1439)), 1);
  assert.equal(currentTrack(row(1440)), 2);
  assert.equal(currentTrack(row(9000)), 2, "after the last one it stays the last");
  assert.equal(currentTrack([]), 0);

  // The one in play has not finished, every one before it has, and none after it has started.
  for (let scrolled = 0; scrolled <= 2400; scrolled += 53) {
    const tracks = row(scrolled);
    const index = currentTrack(tracks);
    tracks.forEach((item, position) => {
      if (position < index) assert.equal(heldProgress(item), 1);
      if (position > index) assert.equal(heldProgress(item), 0);
    });
  }
});

test("a scene plays through most of its stretch and then rests on its result", () => {
  assert.equal(playedProgress(0), 0);
  near(playedProgress(PLAY_SHARE / 2), 0.5);
  assert.equal(playedProgress(PLAY_SHARE), 1);
  assert.equal(playedProgress(1), 1);
  assert.equal(playedProgress(-3), 0);
  for (const progress of [0, 1 / 3, 2 / 3, 1]) near(playedProgress(stretchProgress(progress)), progress);
  assert.ok(PLAY_SHARE > 0.6 && PLAY_SHARE < 1);
});

// A card of 226 px held 101 px below the top of the window, in a track of 677 px: 451 px of travel.
const card = (top: number): TrackMetrics => ({ top, height: 677, held: 226, holdAt: 101 });

test("a track with an approach starts before its held part is in place and ends where the hold ends", () => {
  // The stretch begins while the row is still its own height below the place it is held at.
  assert.equal(approachedProgress(card(101 + 226 + 50), 226), 0);
  assert.equal(approachedProgress(card(101 + 226), 226), 0);
  near(approachedProgress(card(101), 226), 226 / 677);
  assert.equal(approachedProgress(card(101 - 451), 226), 1);
  assert.equal(approachedProgress(card(-4000), 226), 1);
  // It ends exactly where the hold ends, with or without an approach.
  assert.equal(approachedProgress(card(101 - 451), 0), heldProgress(card(101 - 451)));
  // Without an approach it is the progress of the hold.
  for (const top of [600, 101, 0, -200, -350, -900]) near(approachedProgress(card(top), 0), heldProgress(card(top)));
  assert.equal(approachedProgress(card(0), Number.NaN), heldProgress(card(0)));
  assert.equal(approachedProgress(card(0), -80), heldProgress(card(0)), "an approach cannot be negative");

  // Never backwards, and the offset is its inverse.
  let last = 0;
  for (let top = 900; top >= -900; top -= 7) {
    const value = approachedProgress(card(top), 226);
    assert.ok(value >= last && value >= 0 && value <= 1);
    last = value;
  }
  const pageTop = 10064;
  for (const progress of [0, 0.12, 1 / 3, 0.74, 1]) {
    const offset = approachedScrollOffset(pageTop, card(0), 226, progress);
    near(approachedProgress(card(pageTop - offset), 226), progress);
  }
  // The first of its positions is one row above the start of the hold, the last is the end of the hold.
  assert.equal(approachedScrollOffset(pageTop, card(0), 226, 0), heldScrollOffset(pageTop, card(0), 0) - 226);
  assert.equal(approachedScrollOffset(pageTop, card(0), 226, 1), heldScrollOffset(pageTop, card(0), 1));
});

test("a scene can wait, play and rest inside its stretch", () => {
  assert.equal(windowedProgress(0, 0.12, 0.74), 0);
  assert.equal(windowedProgress(0.12, 0.12, 0.74), 0);
  near(windowedProgress(0.43, 0.12, 0.74), 0.5);
  assert.equal(windowedProgress(0.74, 0.12, 0.74), 1);
  assert.equal(windowedProgress(1, 0.12, 0.74), 1);
  assert.equal(windowedProgress(7, 0.12, 0.74), 1);
  assert.equal(windowedProgress(Number.NaN, 0.12, 0.74), 0);
  // From nothing to 0.84 it is the plain play share.
  for (const stretch of [0, 0.2, 0.5, 0.84, 1]) near(windowedProgress(stretch, 0, PLAY_SHARE), playedProgress(stretch));
  // A window with no length is a switch.
  assert.equal(windowedProgress(0.3, 0.5, 0.5), 0);
  assert.equal(windowedProgress(0.5, 0.5, 0.5), 1);
  // Going to a stop lands on that stop.
  for (const stop of [0, 1 / 3, 2 / 3, 1]) near(windowedProgress(windowedStretch(stop, 0.12, 0.74), 0.12, 0.74), stop);
  assert.equal(windowedStretch(-2, 0.12, 0.74), 0.12);
  assert.equal(windowedStretch(2, 0.12, 0.74), 0.74);
});

test("scenes that share a track play one after another", () => {
  assert.deepEqual(sharedProgress(0, 2), [0, 0]);
  assert.deepEqual(sharedProgress(1, 2), [1, 1]);
  // Halfway, the first has finished and the second has not started.
  assert.deepEqual(sharedProgress(0.5, 2), [1, 0]);
  const [first, second] = sharedProgress(0.25, 2);
  near(first, playedProgress(0.5));
  assert.equal(second, 0);
  assert.equal(sharedIndex(0.49, 2), 0);
  assert.equal(sharedIndex(0.5, 2), 1);
  assert.equal(sharedIndex(1, 2), 1);
  // Measured from a page position, the start of a scene's stretch can come out a rounding error short.
  assert.equal(sharedIndex(1 / 3 - 1e-13, 3), 1);
  assert.equal(sharedIndex(0.5 - 1e-6, 2), 0);
  assert.deepEqual(sharedProgress(0.4, 1), [playedProgress(0.4)]);
  assert.deepEqual(sharedProgress(0.4, 0), [playedProgress(0.4)], "a track always has at least one scene");

  // Never two scenes in motion at once, and no scene ever runs backwards.
  let last = [0, 0, 0];
  for (let step = 0; step <= 600; step += 1) {
    const values = sharedProgress(step / 600, 3);
    assert.ok(values.filter((value) => value > 0 && value < 1).length <= 1);
    values.forEach((value, index) => assert.ok(value >= last[index]));
    last = values;
  }

  // Going to a stop of one scene lands on that stop.
  for (const index of [0, 1, 2]) {
    for (const stop of [0, 1 / 3, 2 / 3, 1]) {
      near(sharedProgress(sharedTrackProgress(index, 3, stop), 3)[index], stop);
    }
  }
});

test("a part is held only where it fits the window", () => {
  assert.equal(fitsWindow(600, 768, 16), true);
  assert.equal(fitsWindow(736, 768, 16), true);
  assert.equal(fitsWindow(737, 768, 16), false);
  assert.equal(fitsWindow(0, 768, 16), false, "a part that has not been laid out is not held");
});

test("a following value closes the gap at the same pace at any frame rate", () => {
  // One step of 1/30 s and two steps of 1/60 s end at the same value.
  const once = followStep(0, 1, 1 / 30, 0.3);
  const twice = followStep(followStep(0, 1, 1 / 60, 0.3), 1, 1 / 60, 0.3);
  near(once, twice, 1e-9);
  // After the settling time about 95 % of the gap is closed.
  let value = 0;
  for (let frame = 0; frame < 18; frame += 1) value = followStep(value, 1, 1 / 60, 0.3);
  assert.ok(value > 0.94 && value < 0.96, String(value));
  // It lands on the target instead of creeping towards it for ever.
  for (let frame = 0; frame < 200; frame += 1) value = followStep(value, 1, 1 / 60, 0.3);
  assert.equal(value, 1);
  // It never overshoots, in either direction, and no time means no change.
  assert.ok(followStep(0.2, 0.8, 5, 0.3) <= 0.8);
  assert.ok(followStep(0.8, 0.2, 5, 0.3) >= 0.2);
  assert.equal(followStep(0.2, 0.8, 0, 0.3), 0.2);
  assert.equal(followStep(0.2, 0.8, 1 / 60, 0), 0.8, "without settling time the value is the target");
});
