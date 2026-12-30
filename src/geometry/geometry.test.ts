import assert from "node:assert/strict";
import { test } from "node:test";
import { arrowPath, chevronPath, polylineArrowPath } from "./geometry.ts";
import { coordinateMark } from "./coordinateMark.ts";

const numbers = (d: string) => (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);

test("a chevron ends on the tip and is symmetric about the connector", () => {
  // Pointing right: both arms start 8 units behind the tip, 4.5 above and below it.
  assert.deepEqual(numbers(chevronPath({ x: 0, y: 10 }, { x: 100, y: 10 })), [92, 14.5, 100, 10, 92, 5.5]);
  // Pointing down, with its own size.
  assert.deepEqual(numbers(chevronPath({ x: 5, y: 0 }, { x: 5, y: 40 }, 7, 4)), [1, 33, 5, 40, 9, 33]);
  // On a diagonal the arms keep their length and stay mirror images.
  const [ax, ay, tx, ty, bx, by] = numbers(chevronPath({ x: 0, y: 0 }, { x: 30, y: 40 }, 10, 5));
  assert.ok(Math.abs(Math.hypot(ax - tx, ay - ty) - Math.hypot(bx - tx, by - ty)) < 0.02);
  assert.ok(Math.abs(Math.hypot(ax - tx, ay - ty) - Math.hypot(10, 5)) < 0.02);
});
test("a chevron needs a direction", () => {
  assert.throws(() => chevronPath({ x: 1, y: 1 }, { x: 1, y: 1 }), RangeError);
  assert.throws(() => polylineArrowPath([{ x: 0, y: 0 }]), RangeError);
});
test("arrow paths keep the connector and add the head at its end", () => {
  const segment = { start: { x: 0, y: 0 }, end: { x: 50, y: 0 } };
  assert.equal(arrowPath(segment), "M0 0L50 0M42 4.5L50 0L42 -4.5");
  // A bent connector points along its last leg.
  assert.equal(
    polylineArrowPath([{ x: 0, y: 0 }, { x: 20, y: 0 }, { x: 20, y: 30 }], 6, 3),
    "M0 0L20 0L20 30M17 24L20 30L23 24",
  );
});
test("the coordinate mark keeps its proportions at every size", () => {
  const hero = coordinateMark();
  assert.deepEqual([hero.arm, hero.ring, hero.centre], [62, 9, 4.5]);
  assert.equal(hero.arms, "M0 -62v124M-62 0h124");
  const small = coordinateMark(34);
  assert.ok(Math.abs(small.ring / small.arm - hero.ring / hero.arm) < 0.001);
  assert.ok(Math.abs(small.centre / small.ring - hero.centre / hero.ring) < 0.005);
  assert.throws(() => coordinateMark(0), RangeError);
});
