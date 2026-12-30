import assert from "node:assert/strict";
import { test } from "node:test";
import {
  LAYOUT_SWITCH_ROUTES, PLACE_KEY, isMidPlay, nearestOffsets, openingMove, placeInState, placeRoutes, scrollThatPuts, stateWithPlace,
  stateWithoutPlace, windowOffset, type SavedPlace,
} from "./readingPlace.ts";

const place: SavedPlace = {
  y: 2880, width: 1440, height: 900, anchor: { index: 14, top: -37 }, scene: { id: "nl2map-simplify", variant: "full", progress: 0.42 },
  figure: { id: "nl2map-simplify", variant: "full", top: 118 },
  section: { id: "how-it-works", share: 0.4 },
};

test("a place noted in a history entry is read back as it was", () => {
  assert.deepEqual(placeInState(stateWithPlace(null, place)), place);
  assert.deepEqual(placeInState(stateWithPlace({ other: 1 }, { y: 0, width: 390, height: 844 })), { y: 0, width: 390, height: 844 });
});

test("noting a place keeps what else the entry's state holds", () => {
  assert.deepEqual(stateWithPlace({ other: "kept" }, place), { other: "kept", [PLACE_KEY]: place });
  // A state that is not an object has nothing to keep.
  assert.deepEqual(stateWithPlace("text", place), { [PLACE_KEY]: place });
});

test("a state without a usable place gives none", () => {
  for (const state of [null, undefined, 7, "place", [], {}, { [PLACE_KEY]: null }, { [PLACE_KEY]: { y: "2880", width: 1440, height: 900 } },
    { [PLACE_KEY]: { y: 2880 } }, { [PLACE_KEY]: { y: Number.NaN, width: 1440, height: 900 } }]) {
    assert.equal(placeInState(state), null);
  }
});

test("damaged parts of a place are dropped and the rest is used", () => {
  const read = placeInState({ [PLACE_KEY]: { y: -5, width: 1440, height: 900, anchor: { index: -1, top: 0 }, scene: { id: "nl2map-remove", variant: "full", progress: 7 } } });
  assert.deepEqual(read, { y: 0, width: 1440, height: 900, scene: { id: "nl2map-remove", variant: "full", progress: 1 } });
  assert.deepEqual(placeInState({ [PLACE_KEY]: { y: 10, width: 1, height: 1, anchor: { index: 2.9, top: 12 }, scene: { id: 3 } } }), {
    y: 10, width: 1, height: 1, anchor: { index: 2, top: 12 },
  });
});

test("a new entry made from this one does not carry the place along", () => {
  assert.equal(stateWithoutPlace(stateWithPlace(null, place)), null);
  assert.deepEqual(stateWithoutPlace(stateWithPlace({ other: "kept" }, place)), { other: "kept" });
  assert.equal(stateWithoutPlace(null), null);
  assert.equal(stateWithoutPlace("text"), null);
});

test("a returning visit resumes at its place, also where an old hash remains", () => {
  assert.equal(openingMove({ place, hasTarget: false }), "place");
  assert.equal(openingMove({ place, hasTarget: true }), "place");
});

test("a visit with no place goes to the part its address names, or stays at the top", () => {
  assert.equal(openingMove({ place: null, hasTarget: true }), "target");
  assert.equal(openingMove({ place: null, hasTarget: false }), "none");
});

test("in the same window the text block leads; in another the example that was playing does", () => {
  assert.deepEqual(placeRoutes(place, { width: 1440, height: 900 }), ["anchor", "offset"]);
  assert.deepEqual(placeRoutes(place, { width: 1200, height: 900 }), ["scene", "story", "figure", "held", "anchor", "section", "offset"]);
  assert.deepEqual(placeRoutes(place, { width: 1440, height: 700 }), ["scene", "story", "figure", "held", "anchor", "section", "offset"]);
});

test("the example a reader was at is kept with its state, and the text held beside it", () => {
  const at: SavedPlace = {
    y: 9900, width: 1440, height: 900, anchor: { index: 61, top: 610 }, held: { index: 58, top: 122 },
    figure: { id: "layeralterator-mask", variant: "full", top: 240, progress: 1 },
  };
  assert.deepEqual(placeInState(stateWithPlace(null, at)), at);
  // Something that is held for a while keeps the side of its hold it stood on, and nothing else is taken for one.
  const aside = { ...at, anchor: { index: 2, top: 346, side: "after" as const }, figure: { ...at.figure!, byHand: true, side: "before" as const, through: 420 } };
  assert.deepEqual(placeInState(stateWithPlace(null, aside)), aside);
  assert.deepEqual(placeInState({ [PLACE_KEY]: { y: 1, width: 1, height: 1, anchor: { index: 2, top: 3, side: "left" } } })?.anchor, { index: 2, top: 3 });
  // The example and the held text come before the next text on the page, which belongs to what follows.
  const routes = placeRoutes(at, { width: 1000, height: 900 });
  assert.ok(routes.indexOf("figure") < routes.indexOf("anchor") && routes.indexOf("held") < routes.indexOf("anchor"));
  // Progress is a share, and a damaged one is left out without losing the example.
  const odd = placeInState({ [PLACE_KEY]: { y: 1, width: 1, height: 1, figure: { id: "a", variant: "", top: 0, progress: "1" }, held: { index: -2, top: 0 } } });
  assert.deepEqual(odd, { y: 1, width: 1, height: 1, figure: { id: "a", variant: "", top: 0 } });
  assert.equal(placeInState({ [PLACE_KEY]: { y: 1, width: 1, height: 1, figure: { id: "a", variant: "", top: 0, progress: 4 } } })?.figure?.progress, 1);
});

test("after a switch of layout the page never falls back on the offset", () => {
  assert.deepEqual([...LAYOUT_SWITCH_ROUTES], ["scene", "story", "figure", "held", "anchor", "section"]);
  assert.ok(!LAYOUT_SWITCH_ROUTES.includes("offset"));
});

test("a damaged note of the example in view is dropped", () => {
  const read = placeInState({ [PLACE_KEY]: { y: 10, width: 1, height: 1, figure: { id: "se4g-indicator", variant: "preview", top: "191" } } });
  assert.deepEqual(read, { y: 10, width: 1, height: 1 });
});

test("the noted block is put back where it stood", () => {
  // The block stood 37 px above the window's top edge and stands 400 px below it now: the page scrolls on by 437 px.
  assert.equal(scrollThatPuts(400, -37, 1000, 7000), 1437);
  // Already in place.
  assert.equal(scrollThatPuts(-37, -37, 2880, 7000), 2880);
});

test("the way back to a block stays inside the page", () => {
  assert.equal(scrollThatPuts(100, 300, 50, 7000), 0);
  assert.equal(scrollThatPuts(5000, 0, 4000, 6396), 6396);
  // While the page is still shorter than the window there is nowhere to scroll to.
  assert.equal(scrollThatPuts(5000, 0, 0, -120), 0);
});

test("an example at either end of its play is not in the middle of anything", () => {
  for (const progress of [0, 0.0136, 0.03, 0.97, 0.99, 1]) assert.equal(isMidPlay(progress), false, String(progress));
  for (const progress of [0.04, 1 / 3, 0.5, 0.96]) assert.equal(isMidPlay(progress), true, String(progress));
  assert.equal(isMidPlay(Number.NaN), false);
});

test("a place keeps its share of the window's height when the window changes", () => {
  // 988 px down a window of 1180 px lies below the lower edge of one that is 820 px high.
  assert.equal(windowOffset(988, 1180, 820), 687);
  assert.equal(windowOffset(246, 820, 1180), 354);
  assert.equal(windowOffset(-40, 900, 450), -20);
  // The same window, or one whose height is not known, leaves the offset as it is.
  assert.equal(windowOffset(300, 900, 900), 300);
  assert.equal(windowOffset(300, 0, 900), 300);
  assert.equal(windowOffset(300, 900, 0), 300);
});

test("the stand-in for a block that is not shown is looked for nearest first, inside the list", () => {
  assert.deepEqual(nearestOffsets(5, 2), [0, 1, -1, 2, -2]);
  assert.deepEqual(nearestOffsets(4, 0), [0, 1, 2, 3]);
  assert.deepEqual(nearestOffsets(4, 3), [0, -1, -2, -3]);
  assert.deepEqual(nearestOffsets(0, 0), []);
  // Every position of the list is reached exactly once.
  const reached = new Set(nearestOffsets(9, 6).map((offset) => 6 + offset));
  assert.equal(reached.size, 9);
  assert.equal(nearestOffsets(9, 6).length, 9);
});
