import assert from "node:assert/strict";
import { test } from "node:test";
import { contourLines, joinSegments } from "./contours.ts";
import {
  bounds, centroid, isSimplePolygon, linePath, pointInPolygon, polygonArea, polygonPath, polygonsIntersect, rotate,
  segmentsCross, signedArea, type XY,
} from "./polygon.ts";

const square: XY[] = [[0, 0], [10, 0], [10, 10], [0, 10]];
/** An L: a 10 x 10 square with its lower right quarter cut out. */
const ell: XY[] = [[0, 0], [10, 0], [10, 5], [5, 5], [5, 10], [0, 10]];

test("a polygon has an area, a direction, a bounding box and a path", () => {
  assert.equal(polygonArea(square), 100);
  assert.equal(polygonArea(ell), 75);
  // Clockwise on screen is positive, and the reverse is its negative.
  assert.equal(signedArea(square), 100);
  assert.equal(signedArea([...square].reverse()), -100);
  assert.deepEqual(bounds(ell), { minX: 0, minY: 0, maxX: 10, maxY: 10, width: 10, height: 10 });
  assert.equal(polygonPath(square), "M0 0L10 0L10 10L0 10Z");
  assert.equal(linePath(square), "M0 0L10 0L10 10L0 10");
  assert.equal(polygonPath([[1.234, 5.678], [2, 3], [4, 4]]), "M1.23 5.68L2 3L4 4Z");
  assert.deepEqual(centroid(square), [5, 5]);
});

test("a point in a recess is outside the polygon", () => {
  assert.ok(pointInPolygon([2, 2], ell));
  assert.ok(pointInPolygon([2, 8], ell));
  assert.ok(pointInPolygon([8, 2], ell));
  assert.ok(!pointInPolygon([8, 8], ell));
  assert.ok(!pointInPolygon([12, 2], ell));
  assert.ok(!pointInPolygon([-1, 5], ell));
});

test("segments cross only at a point inside both", () => {
  assert.ok(segmentsCross([0, 0], [10, 10], [0, 10], [10, 0]));
  // Meeting at an end, lying on one line and running apart are not crossings.
  assert.ok(!segmentsCross([0, 0], [10, 10], [10, 10], [20, 0]));
  assert.ok(!segmentsCross([0, 0], [10, 0], [5, 0], [15, 0]));
  assert.ok(!segmentsCross([0, 0], [10, 0], [0, 5], [10, 5]));
  assert.ok(!segmentsCross([0, 0], [4, 4], [6, 6], [0, 12]));
});

test("an outline that crosses itself is not a simple polygon", () => {
  assert.ok(isSimplePolygon(square));
  assert.ok(isSimplePolygon(ell));
  assert.ok(!isSimplePolygon([[0, 0], [10, 10], [10, 0], [0, 10]]));
});

test("polygons intersect when they share area, and not when they only touch", () => {
  const shifted = (dx: number, dy: number): XY[] => square.map(([x, y]) => [x + dx, y + dy]);
  assert.ok(polygonsIntersect(square, shifted(5, 5)));
  assert.ok(polygonsIntersect(square, [[2, 2], [4, 2], [4, 4], [2, 4]]), "one inside the other");
  assert.ok(polygonsIntersect([[2, 2], [4, 2], [4, 4], [2, 4]], square), "and the other way round");
  assert.ok(!polygonsIntersect(square, shifted(10, 0)), "a shared edge is not shared area");
  assert.ok(!polygonsIntersect(square, shifted(14, 3)));
  // A square in the recess of the L touches two of its walls and shares no area with it.
  assert.ok(!polygonsIntersect(ell, [[5, 5], [10, 5], [10, 10], [5, 10]]));
});

test("rotation turns clockwise on screen and keeps distances", () => {
  assert.deepEqual(rotate([10, 0], 90, [0, 0]), [0, 10]);
  assert.deepEqual(rotate([10, 0], -90, [0, 0]), [0, -10]);
  const turned = square.map((corner) => rotate(corner, 33, [5, 5]));
  assert.ok(Math.abs(polygonArea(turned) - 100) < 0.2);
  for (const [x, y] of turned) assert.ok(Math.abs(Math.hypot(x - 5, y - 5) - Math.hypot(5, 5)) < 0.01);
});

test("the contour of a cone is one closed ring at the right radius", () => {
  // A cone 20 units high whose height falls by 1 per unit of distance from (20, 20).
  const cone = Array.from({ length: 41 }, (_row, row) => Array.from({ length: 41 }, (_column, column) => 20 - Math.hypot(column - 20, row - 20)));
  const rings = contourLines(cone, 10);
  assert.equal(rings.length, 1);
  const [ring] = rings;
  assert.deepEqual(ring[0], ring[ring.length - 1], "the ring closes on its first point");
  for (const [x, y] of ring) assert.ok(Math.abs(Math.hypot(x - 20, y - 20) - 10) < 0.15, `vertex ${x},${y} is off the ring`);
  // This level passes exactly through grid nodes. No segment of the ring is a point.
  ring.slice(1).forEach(([x, y], index) => assert.ok(Math.hypot(x - ring[index][0], y - ring[index][1]) > 1e-6));
  assert.equal(contourLines(cone, 10.3).length, 1);
});

test("a contour that leaves the grid is an open line from edge to edge", () => {
  // A plane rising to the east: the level 5.5 is the vertical line x = 5.5.
  const plane = Array.from({ length: 5 }, () => Array.from({ length: 11 }, (_, column) => column));
  const lines = contourLines(plane, 5.5);
  assert.equal(lines.length, 1);
  const [line] = lines;
  assert.equal(line.length, 5);
  for (const [x] of line) assert.ok(Math.abs(x - 5.5) < 1e-9);
  assert.deepEqual(new Set([line[0][1], line[line.length - 1][1]]), new Set([0, 4]), "it runs from the top edge to the bottom edge");
  // No level, no line.
  assert.deepEqual(contourLines(plane, 42), []);
});

test("segments join into the longest runs, whatever their order and direction", () => {
  const a: XY = [0, 0], b: XY = [1, 0], c: XY = [2, 1], d: XY = [3, 1];
  const [line, ...rest] = joinSegments([[c, d], [b, a], [c, b]]);
  assert.equal(rest.length, 0);
  assert.ok([[a, b, c, d], [d, c, b, a]].some((expected) => JSON.stringify(expected) === JSON.stringify(line)));
  // Segments that share no end stay apart.
  assert.equal(joinSegments([[a, b], [c, d]]).length, 2);
});
