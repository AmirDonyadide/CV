import assert from "node:assert/strict";
import { test } from "node:test";
import { trimSegmentBetweenCircles, resolveEdges, rectangleAnchor, transformPoint } from "./geometry.ts";

const node = (x: number, y: number, radius: number) => ({ point: { x, y }, radius });
const near = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);

for (const { name, a, b, start, end } of [
  { name: "horizontal", a: node(0, 0, 10), b: node(100, 0, 20), start: [10, 0], end: [80, 0] },
  { name: "vertical", a: node(0, 0, 10), b: node(0, 100, 20), start: [0, 10], end: [0, 80] },
  { name: "diagonal", a: node(0, 0, 10), b: node(60, 80, 20), start: [6, 8], end: [48, 64] },
  { name: "reversed", a: node(100, 0, 20), b: node(0, 0, 10), start: [80, 0], end: [10, 0] },
  { name: "translated", a: node(-70, -90, 10), b: node(-10, -10, 20), start: [-64, -82], end: [-22, -26] },
]) {
  test(`trims ${name} edges to both circumferences`, () => {
    const segment = trimSegmentBetweenCircles(a, b);
    assert.ok(segment);
    near(segment.start.x, start[0]);
    near(segment.start.y, start[1]);
    near(segment.end.x, end[0]);
    near(segment.end.y, end[1]);
    near(Math.hypot(segment.start.x - a.point.x, segment.start.y - a.point.y), a.radius);
    near(Math.hypot(segment.end.x - b.point.x, segment.end.y - b.point.y), b.radius);
  });
}
test("omits coincident, touching and overlapping edges instead of reversing them or emitting NaN", () => {
  for (const x of [0, 15, 20]) assert.equal(trimSegmentBetweenCircles(node(0, 0, 10), node(x, 0, 10)), null);
});
test("zero-radius anchors retain their exact points", () => {
  assert.deepEqual(trimSegmentBetweenCircles(node(0, 0, 0), node(100, 0, 0)), {
    start: { x: 0, y: 0 },
    end: { x: 100, y: 0 },
  });
});
test("rejects negative circle radii", () => {
  assert.throws(() => trimSegmentBetweenCircles(node(0, 0, -1), node(10, 0, 1)), RangeError);
});
test("every edge at a hub resolves the same node and responds to radius changes", () => {
  const nodes = { hub: node(0, 0, 10), right: node(100, 0, 20), down: node(0, 100, 20), diagonal: node(60, 80, 20) };
  const edges = [
    { from: "hub", to: "right" },
    { from: "hub", to: "down" },
    { from: "hub", to: "diagonal" },
  ] as const;
  for (const edge of resolveEdges(nodes, edges)) assert.strictEqual(edge.from, nodes.hub);
  nodes.hub.radius = 20;
  for (const edge of resolveEdges(nodes, edges)) {
    assert.ok(edge.segment);
    near(Math.hypot(edge.segment.start.x, edge.segment.start.y), 20);
  }
});
test("rectangle anchors follow the center and boundary after size changes", () => {
  const rect = { x: 10, y: 20, width: 80, height: 40 };
  assert.deepEqual(rectangleAnchor(rect, "left"), { x: 10, y: 40 });
  assert.deepEqual(rectangleAnchor(rect, "right"), { x: 90, y: 40 });
  assert.deepEqual(rectangleAnchor(rect, "top"), { x: 50, y: 20 });
  assert.deepEqual(rectangleAnchor(rect, "bottom"), { x: 50, y: 60 });
  rect.height = 80;
  assert.deepEqual(rectangleAnchor(rect, "right"), { x: 90, y: 60 });
});
test("anchors and artwork use the same translate/scale transform", () => {
  assert.deepEqual(transformPoint({ x: 100, y: 50 }, { x: 20, y: -10, scaleX: 0.5, scaleY: 2 }), { x: 70, y: 90 });
});

// --- Diagram connectors -------------------------------------------------------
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
