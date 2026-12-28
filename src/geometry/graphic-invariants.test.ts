import assert from "node:assert/strict";
import { test } from "node:test";
const near = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);

// Consumer invariants: catch unrelated coordinate edits that disconnect diagrams.
import {
  buildModelNodes,
  buildModelConnections,
  tableInput,
  tableOutput,
  systemInput,
  spatialOutput,
} from "../sections/WhatIBuild/build.geometry.ts";
import { experienceNodes } from "../sections/Experience/experience.geometry.ts";
import { journeyNodes } from "../sections/Journey/journey.geometry.ts";

test("capability workflow anchors share one horizontal axis", () => {
  for (const anchor of [
    tableInput,
    tableOutput,
    systemInput,
    buildModelNodes["0"].point,
    buildModelNodes["3"].point,
    buildModelNodes["5"].point,
  ])
    near(anchor.y, spatialOutput.y);
});
// The classifier and PoliYoga drawings these tests once covered were replaced by the
// illustrated examples; their invariants are in scene-geometry.test.ts.
test("capability actual edges retain node identity and terminate on both node boundaries", () => {
  for (const edge of buildModelConnections) {
    const nodes: unknown[] = Object.values(buildModelNodes);
    assert.ok(nodes.includes(edge.from));
    assert.ok(nodes.includes(edge.to));
    assert.ok(edge.segment);
    near(
      Math.hypot(edge.segment.start.x - edge.from.point.x, edge.segment.start.y - edge.from.point.y),
      edge.from.radius,
    );
    near(Math.hypot(edge.segment.end.x - edge.to.point.x, edge.segment.end.y - edge.to.point.y), edge.to.radius);
  }
});
test("straight timeline events share their path axis", () => {
  near(experienceNodes.safe.point.x, experienceNodes.iip.point.x);
  near(experienceNodes.safe.point.x, experienceNodes.nova.point.x);
  near(journeyNodes.tehran.point.y, journeyNodes.milan.point.y);
  near(journeyNodes.karlsruhe.point.x, journeyNodes.bonn.point.x);
});

// --- Phase 05 invariants ------------------------------------------------------
import {
  SYSTEM_AXIS_ROW,
  SYSTEM_ROW_SIZE,
  SYSTEM_SIDEBAR,
  middlePlane,
  mobileSystemFrame,
  mobileSystemPane,
  mobileSystemRows,
  mobileModelConnections,
  mobileModelNodes,
  mobilePlanes,
  mobileSpatialRoute,
  spatialRoute,
  systemFrame,
  systemPane,
  systemRows,
} from "../sections/WhatIBuild/build.geometry.ts";
import { journeyArc } from "../sections/Journey/journey.geometry.ts";

type XY = { x: number; y: number };
const span = (a: XY, b: XY) => Math.hypot(b.x - a.x, b.y - a.y);
/** Distance from a point to the nearest edge of a convex quadrilateral, negative outside it. */
function insetWithin(point: XY, quad: readonly XY[]): number {
  const centre = { x: quad.reduce((sum, q) => sum + q.x, 0) / 4, y: quad.reduce((sum, q) => sum + q.y, 0) / 4 };
  return Math.min(
    ...quad.map((a, index) => {
      const b = quad[(index + 1) % quad.length];
      const side = (q: XY) => ((b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x)) / span(a, b);
      return side(point) * Math.sign(side(centre));
    }),
  );
}

test("sidebar rows stay inside their sidebar in both sizes of the system window", () => {
  for (const row of systemRows) {
    assert.ok(systemFrame.x + 31 + row.left.line <= systemPane.x - 6);
    assert.ok(systemFrame.x + systemFrame.width - SYSTEM_SIDEBAR + 31 + row.right.line <= systemFrame.x + systemFrame.width - 6);
  }
  // Rows are spread over the pane, not bunched at its top.
  const last = systemRows[systemRows.length - 1];
  assert.ok(systemPane.y + systemPane.height - (last.y + SYSTEM_ROW_SIZE) <= 40);
  assert.ok(systemRows[0].y - systemPane.y >= 16);
  for (const row of mobileSystemRows) {
    assert.ok(mobileSystemFrame.x + 23 + row.line <= mobileSystemPane.x - 4);
    assert.ok(mobileSystemPane.x + mobileSystemPane.width + 23 + row.line <= mobileSystemFrame.x + mobileSystemFrame.width - 4);
  }
});
test("the workflow arrow points at the selected row of the system window", () => {
  const row = systemRows[SYSTEM_AXIS_ROW];
  near(row.y + SYSTEM_ROW_SIZE / 2, spatialOutput.y);
  assert.ok(row.left.selected);
  assert.equal(systemRows.filter((item) => item.left.selected).length, 1);
});
test("the capability system window is centred on the workflow axis at its drawn size", () => {
  near(systemFrame.y + systemFrame.height / 2, spatialOutput.y);
  near(systemPane.width, systemFrame.width - SYSTEM_SIDEBAR * 2);
});
test("route nodes sit inside their plane, clear of its edge", () => {
  for (const node of spatialRoute) assert.ok(insetWithin(node, middlePlane) >= 12, `desktop node ${node.x},${node.y}`);
  for (const node of mobileSpatialRoute) assert.ok(insetWithin(node, mobilePlanes[1]) >= 6, `phone node ${node.x},${node.y}`);
});
test("phone capability edges terminate on both node boundaries", () => {
  for (const edge of mobileModelConnections) {
    assert.ok(edge.segment);
    near(span(edge.segment.start, edge.from.point), edge.from.radius);
    near(span(edge.segment.end, edge.to.point), edge.to.radius);
  }
  for (const id of ["0", "3", "5"]) near(mobileModelNodes[id].point.y, mobileModelNodes["0"].point.y);
});
test("the education arc leaves and reaches its two cities alike", () => {
  const [startX, startY, c1x, c1y, c2x, c2y, endX, endY] = (journeyArc.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const { tehran, milan } = journeyNodes;
  near(Math.round((startX - tehran.point.x) * 10), Math.round((milan.point.x - endX) * 10));
  near(startY, endY);
  near(c1y, c2y);
  near(Math.round((c1x - startX) * 10), Math.round((endX - c2x) * 10));
  // Both ends stop the same distance outside the node rings.
  const clearance = span({ x: startX, y: startY }, tehran.point) - tehran.radius;
  assert.ok(clearance > 6 && clearance < 10);
});
