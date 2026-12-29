import assert from "node:assert/strict";
import { test } from "node:test";
import { entryScroll, historyMethodForHash, resolveRestoredScroll, restoresPreviousPosition } from "./scrollMemory.ts";

test("reloads and Back/Forward restore the previous position; fresh visits do not", () => {
  assert.equal(restoresPreviousPosition("reload"), true);
  assert.equal(restoresPreviousPosition("back_forward"), true);
  assert.equal(restoresPreviousPosition("navigate"), false);
  assert.equal(restoresPreviousPosition("prerender"), false);
  assert.equal(restoresPreviousPosition(undefined), false);
});

test("returning from a case study resumes at the remembered offset", () => {
  assert.equal(resolveRestoredScroll({ storedScroll: 6142, targetTop: null, maximumScroll: 12452 }), 6142);
});

test("a remembered offset wins over a stale section hash", () => {
  // The visitor jumped to Experience, scrolled back up to a project and opened it.
  assert.equal(resolveRestoredScroll({ storedScroll: 6142, targetTop: 8670, maximumScroll: 12452 }), 6142);
});

test("a fresh visit with a hash lands on the section start", () => {
  assert.equal(resolveRestoredScroll({ storedScroll: null, targetTop: 8670, maximumScroll: 12452 }), 8670);
});

test("restored positions stay inside the scrollable range", () => {
  assert.equal(resolveRestoredScroll({ storedScroll: 20000, targetTop: null, maximumScroll: 12452 }), 12452);
  assert.equal(resolveRestoredScroll({ storedScroll: -40, targetTop: null, maximumScroll: 12452 }), 0);
  assert.equal(resolveRestoredScroll({ storedScroll: null, targetTop: null, maximumScroll: 12452 }), 0);
  assert.equal(resolveRestoredScroll({ storedScroll: 500, targetTop: null, maximumScroll: -200 }), 0);
});

test("an entry in another language keeps its offset, and its place at the end of a longer page", () => {
  assert.equal(entryScroll(3402, 16196, 900), 3402);
  assert.equal(entryScroll(0, 16196, 900), 0);
  // The German page is longer than the English one that is still on screen: its offset was cut off there.
  assert.equal(resolveRestoredScroll({ storedScroll: entryScroll(15296, 16196, 900), targetTop: null, maximumScroll: 15440 }), 15440);
  // Before the sections have come, the short page must not be taken for the end of the long one.
  assert.equal(entryScroll(2160, 3060, 900), 3060);
  assert.equal(entryScroll(0, 900, 900), 0);
});

test("section jumps add one history entry and never stack the same hash", () => {
  assert.equal(historyMethodForHash("", "#experience"), "push");
  assert.equal(historyMethodForHash("#projects", "#experience"), "push");
  assert.equal(historyMethodForHash("#experience", "#experience"), "replace");
});
