import assert from "node:assert/strict";
import { test } from "node:test";
import { bounds, isSimplePolygon, pointInPolygon, polygonArea, polygonsIntersect, type XY } from "./polygon.ts";
import { SCENE_STOPS } from "../scenes/progress.ts";
import {
  NARROW_GAP, SMALL_OFFSET, SPLIT_EDGE, SPLIT_SIZE, SPLIT_START, clampSplit, features, generalizedFootprints, generalizedPaths,
  generalizedPercent, largestRemovedArea, onStage, originalFootprints, originalPaths, splitCounts, splitModel, splitShareAt,
} from "../scenes/nl2map/split.model.ts";
import { COMPARE_OPENING_STOP, DIVIDER_STOPS, compareModel, dividerAt, progressAtDivider } from "../scenes/se4g/compare.model.ts";
import { VALLEY_SIZE } from "../scenes/se4g/valley.geometry.ts";

const near = (actual: number, expected: number, tolerance = 1e-6) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not ${expected}`);
const sameCorner = (a: XY, b: XY) => a[0] === b[0] && a[1] === b[1];
/** Distance from a point to the outline of a polygon. */
function distanceToOutline([x, y]: XY, outline: readonly XY[]): number {
  let best = Infinity;
  outline.forEach(([ax, ay], index) => {
    const [bx, by] = outline[(index + 1) % outline.length];
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  });
  return best;
}
/** Whether a point lies inside a polygon or on its outline. */
const within = (point: XY, outline: readonly XY[]) => pointInPolygon(point, outline) || distanceToOutline(point, outline) < 1e-9;
const number = (value: string | number) => Number(value);

test("the block has thirteen separate footprints inside the drawing", () => {
  assert.equal(originalFootprints.length, 13);
  assert.equal(new Set(originalFootprints.map((footprint) => footprint.id)).size, 13);
  for (const footprint of originalFootprints) {
    assert.ok(footprint.outline.length >= 4);
    assert.ok(isSimplePolygon(footprint.outline), `${footprint.id} crosses itself`);
    // Every wall runs along one of the block's two axes.
    footprint.outline.forEach(([x, y], index) => {
      const [nx, ny] = footprint.outline[(index + 1) % footprint.outline.length];
      assert.ok(x === nx || y === ny, `${footprint.id} has a slanted wall`);
      assert.ok(x !== nx || y !== ny, `${footprint.id} repeats a corner`);
    });
    // Turned as it is drawn, the footprint stays well inside the stage.
    for (const corner of footprint.outline) {
      const [x, y] = onStage(corner);
      assert.ok(x >= 24 && x <= SPLIT_SIZE.width - 24 && y >= 24 && y <= SPLIT_SIZE.height - 24, `${footprint.id} reaches the edge at ${x}, ${y}`);
    }
  }
  originalFootprints.forEach((first, index) => {
    for (const second of originalFootprints.slice(index + 1)) {
      assert.ok(!polygonsIntersect(first.outline, second.outline), `${first.id} and ${second.id} overlap`);
    }
  });
});

test("the generalized side changes the block in three ways and leaves the rest alone", () => {
  assert.deepEqual(
    { removed: splitCounts.removed, simplified: splitCounts.simplified, merged: splitCounts.merged, kept: splitCounts.kept },
    { removed: 3, simplified: 3, merged: 2, kept: 3 },
  );
  // Thirteen footprints: three go, and two pairs become one each.
  assert.equal(splitCounts.footprintsBefore, 13);
  assert.equal(splitCounts.footprintsAfter, 13 - splitCounts.removed - splitCounts.merged);
  assert.equal(splitCounts.footprintsAfter, 8);
  assert.equal(splitCounts.cornersBefore, originalFootprints.reduce((sum, footprint) => sum + footprint.outline.length, 0));
  assert.ok(splitCounts.cornersAfter < splitCounts.cornersBefore / 2);
  assert.deepEqual([splitCounts.cornersBefore, splitCounts.cornersAfter], [118, 46]);

  // What stays on the generalized side does not overlap, and a kept footprint is the same on both sides.
  const remaining = generalizedFootprints.filter((footprint) => footprint.change !== "removed");
  assert.equal(remaining.length, splitCounts.footprintsAfter);
  remaining.forEach((first, index) => {
    assert.ok(isSimplePolygon(first.outline), `${first.id} crosses itself`);
    for (const second of remaining.slice(index + 1)) assert.ok(!polygonsIntersect(first.outline, second.outline), `${first.id} and ${second.id} overlap`);
  });
  for (const feature of features) {
    if (feature.change !== "kept") continue;
    assert.deepEqual(generalizedFootprints.find((footprint) => footprint.id === feature.id)?.outline, feature.outline);
  }
  // One path per footprint on each side.
  assert.equal(originalPaths.length, 13);
  assert.equal(generalizedPaths.length, features.length);
  assert.equal(new Set(originalPaths.map((path) => path.d)).size, 13);
});

test("simplifying takes away small offsets and nothing else", () => {
  for (const feature of features) {
    if (feature.change !== "simplified") continue;
    const { outline, result } = feature;
    assert.ok(result.length < outline.length / 2, `${feature.id} keeps most of its corners`);
    // Every corner of the simple outline is a corner of the detailed one, in the same order.
    let from = 0;
    for (const corner of result) {
      const index = outline.findIndex((candidate, position) => position >= from && sameCorner(candidate, corner));
      assert.ok(index !== -1, `${feature.id}: corner ${corner} is not on the detailed outline`);
      from = index + 1;
    }
    // Every corner that goes stands a short way off a wall of the simple outline, or on it.
    for (const corner of outline) {
      if (result.some((kept) => sameCorner(kept, corner))) continue;
      const offset = distanceToOutline(corner, result);
      assert.ok(offset <= SMALL_OFFSET, `${feature.id}: corner ${corner} stands ${offset} off the wall`);
    }
    // The building keeps its size, its place and its extent.
    const change = Math.abs(polygonArea(result) - polygonArea(outline)) / polygonArea(outline);
    assert.ok(change < 0.06, `${feature.id} changes its area by ${(change * 100).toFixed(1)} %`);
    const before = bounds(outline);
    const after = bounds(result);
    for (const side of ["minX", "minY", "maxX", "maxY"] as const) assert.ok(Math.abs(before[side] - after[side]) <= SMALL_OFFSET);
  }
});

test("merging bridges a narrow gap between two facing walls", () => {
  for (const feature of features) {
    if (feature.change !== "merged") continue;
    const [first, second] = feature.parts;
    const { bridge, result } = feature;
    // The bridge is a strip no wider than a narrow gap, and it fills the space between the two walls exactly.
    const strip = bounds(bridge);
    assert.ok(strip.width > 0 && strip.width <= NARROW_GAP, `${feature.id}: the gap is ${strip.width} wide`);
    assert.equal(bounds(first).maxX, strip.minX);
    assert.equal(bounds(second).minX, strip.maxX);
    near(polygonArea(result), polygonArea(first) + polygonArea(second) + polygonArea(bridge));
    // Nothing of either building is lost, and no wall is left inside the new outline.
    for (const corner of [...first, ...second]) assert.ok(within(corner, result), `${feature.id}: corner ${corner} falls outside`);
    assert.ok(isSimplePolygon(result));
    assert.ok(result.length <= first.length + second.length - 2);
  }
});

test("what is removed is smaller than anything that stays", () => {
  const stays = features.flatMap((feature) => {
    if (feature.change === "removed") return [];
    return feature.change === "merged" ? feature.parts : [feature.outline];
  });
  for (const outline of stays) assert.ok(polygonArea(outline) > 2 * largestRemovedArea);
  // A removed footprint stands alone: it touches no other one.
  for (const feature of features) {
    if (feature.change !== "removed") continue;
    for (const other of originalFootprints) {
      if (other.id === feature.id) continue;
      const a = bounds(feature.outline);
      const b = bounds(other.outline);
      const apart = Math.max(a.minX - b.maxX, b.minX - a.maxX, a.minY - b.maxY, b.minY - a.maxY);
      assert.ok(apart >= 4 || !polygonsIntersect(feature.outline, other.outline), `${feature.id} touches ${other.id}`);
    }
  }
});

test("the divider splits the drawing and never leaves it", () => {
  const width = SPLIT_SIZE.width;
  let last = -1;
  for (let step = 0; step <= 200; step += 1) {
    const frame = splitModel(step / 200);
    const x = number(frame["clip-original"].width);
    // The two sides meet at the divider and together cover the drawing.
    assert.equal(number(frame["clip-generalized"].x), x);
    near(x + number(frame["clip-generalized"].width), width, 0.011);
    assert.equal(frame.divider.transform, `translate(${x} 0)`);
    assert.ok(x >= width * SPLIT_EDGE - 0.01 && x <= width * (1 - SPLIT_EDGE) + 0.01);
    assert.ok(x >= last, "the divider runs backwards");
    last = x;
    for (const label of ["label-original", "label-generalized"]) {
      const opacity = number(frame[label].opacity);
      assert.ok(opacity >= 0 && opacity <= 1);
    }
  }
  // It starts in the middle, with both names in view; at either end the name of the narrow side gives way.
  const start = splitModel(SPLIT_START);
  assert.equal(number(start["clip-original"].width), width / 2);
  assert.equal(number(start["label-original"].opacity), 1);
  assert.equal(number(start["label-generalized"].opacity), 1);
  assert.equal(number(splitModel(0)["label-original"].opacity), 0);
  assert.equal(number(splitModel(1)["label-generalized"].opacity), 0);
  // Values outside the range, and no value at all, are taken as its ends.
  assert.deepEqual(splitModel(-4), splitModel(0));
  assert.deepEqual(splitModel(9), splitModel(1));
  assert.deepEqual(splitModel(Number.NaN), splitModel(0));
  // A place on the drawing leads back to the share that puts the divider there.
  for (const share of [0, 0.2, 0.5, 0.77, 1]) near(splitShareAt(clampSplit(share)), share);
  assert.equal(splitShareAt(0), 0);
  assert.equal(splitShareAt(1), 1);
  // The slider reports whole percent of the generalized side.
  assert.equal(generalizedPercent(0), 100);
  assert.equal(generalizedPercent(0.5), 50);
  assert.equal(generalizedPercent(1), 0);
});

test("a dragged layer divider is at the place it was dragged to", () => {
  const width = VALLEY_SIZE.width;
  for (let step = 0; step <= 100; step += 1) {
    const share = DIVIDER_STOPS[0] + ((DIVIDER_STOPS[3] - DIVIDER_STOPS[0]) * step) / 100;
    const progress = progressAtDivider(share);
    assert.ok(progress >= 0 && progress <= 1);
    near(dividerAt(progress) / width, share, 1e-4);
  }
  // At and beyond the ends of its range it is at the first or the last step; at a stop in between it is the first value that reaches it.
  assert.equal(progressAtDivider(0), 0);
  assert.equal(progressAtDivider(DIVIDER_STOPS[0]), 0);
  assert.equal(progressAtDivider(DIVIDER_STOPS[3]), 1);
  assert.equal(progressAtDivider(2), 1);
  near(dividerAt(progressAtDivider(-1)) / width, DIVIDER_STOPS[0], 1e-4);
  near(dividerAt(progressAtDivider(2)) / width, DIVIDER_STOPS[3], 1e-4);
  assert.ok(progressAtDivider(DIVIDER_STOPS[2]) <= SCENE_STOPS[2] && progressAtDivider(DIVIDER_STOPS[2]) > SCENE_STOPS[2] - 0.04);
  // Dragging right never takes the scene backwards.
  let last = 0;
  for (let step = 0; step <= 200; step += 1) {
    const progress = progressAtDivider(step / 200);
    assert.ok(progress >= last - 1e-9);
    last = progress;
  }
  // When it first comes into view the comparison goes to the split, where both layers and both names show.
  const opening = compareModel(SCENE_STOPS[COMPARE_OPENING_STOP]);
  assert.equal(number(opening["label-scenario"].opacity), 1);
  assert.equal(number(opening["label-base"].opacity), 1);
});
