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
import {
  classifierNodes,
  classifierConnections,
  classifierBaseline,
  classifierImages,
  classifierMatrix,
} from "../sections/AdditionalWork/additional.geometry.ts";
import { overviewAnchors } from "../sections/Hero/hero.geometry.ts";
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
test("classifier arrows, tiles, network and matrix share their vertical center", () => {
  near(classifierImages.y + classifierImages.height / 2, classifierBaseline);
  near(classifierMatrix.y + classifierMatrix.height / 2, classifierBaseline);
  for (const column of [0, 1, 2, 3]) near(classifierNodes[`${column}-1`].point.y, classifierBaseline);
});
for (const [name, nodes, edges] of [
  ["capability", buildModelNodes, buildModelConnections],
  ["classifier", classifierNodes, classifierConnections],
] as const) {
  test(`${name} actual edges retain node identity and terminate on both node boundaries`, () => {
    for (const edge of edges) {
      assert.ok(Object.values(nodes).includes(edge.from));
      assert.ok(Object.values(nodes).includes(edge.to));
      assert.ok(edge.segment);
      near(
        Math.hypot(edge.segment.start.x - edge.from.point.x, edge.segment.start.y - edge.from.point.y),
        edge.from.radius,
      );
      near(Math.hypot(edge.segment.end.x - edge.to.point.x, edge.segment.end.y - edge.to.point.y), edge.to.radius);
    }
  });
}
test("hero overview arrows use a common row center at both layouts", () => {
  for (const mobile of [false, true]) {
    const anchors = overviewAnchors(mobile);
    anchors.forEach((from, i) => {
      if (i < anchors.length - 1 && !(mobile && i === 3)) near(from.right.y, anchors[i + 1].left.y);
    });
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
  HERO_SYSTEM_SIDEBAR,
  OVERVIEW_ARROW_GAP,
  heroGrid,
  heroLayerStack,
  heroSystemFrame,
  heroSystemPane,
  heroSystemRows,
  historyExtents,
  layerBoundary,
  layerOutlines,
  layerPoints,
  layerRoute,
  overviewArrowPoints,
  planePoint,
  rasterGridLines,
} from "../sections/Hero/hero.geometry.ts";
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
import {
  classifierEdges,
  yogaCard,
  yogaDatabase,
  yogaDatabaseX,
  yogaWindow,
} from "../sections/AdditionalWork/additional.geometry.ts";
import { journeyArc } from "../sections/Journey/journey.geometry.ts";

type XY = { x: number; y: number };
const span = (a: XY, b: XY) => Math.hypot(b.x - a.x, b.y - a.y);
/** Length of every subpath of an absolute M/L/C path; curves are measured by sampling. */
function subpathLengths(d: string): number[] {
  const lengths: number[] = [];
  let cursor: XY | null = null;
  for (const [, command, body] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const values = (body.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    if (command === "M") {
      lengths.push(0);
      cursor = { x: values[0], y: values[1] };
    } else if (command === "L" && cursor) {
      const next = { x: values[0], y: values[1] };
      lengths[lengths.length - 1] += span(cursor, next);
      cursor = next;
    } else if (command === "C" && cursor) {
      const [x1, y1, x2, y2, x3, y3] = values;
      let previous = cursor;
      for (let step = 1; step <= 40; step += 1) {
        const t = step / 40;
        const u = 1 - t;
        const next = {
          x: u ** 3 * cursor.x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * x3,
          y: u ** 3 * cursor.y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * y3,
        };
        lengths[lengths.length - 1] += span(previous, next);
        previous = next;
      }
      cursor = { x: x3, y: y3 };
    }
  }
  return lengths;
}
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

test("hero overview connectors have room for their arrowhead", () => {
  // The phone row once left 0.16 units between the model and the system window.
  for (const mobile of [false, true]) {
    for (const points of overviewArrowPoints(mobile)) {
      const lastLeg = span(points[points.length - 2], points[points.length - 1]);
      const whole = points.slice(1).reduce((sum, point, index) => sum + span(points[index], point), 0);
      assert.ok(lastLeg >= 14, `${mobile ? "phone" : "desktop"} connector ends on a ${lastLeg.toFixed(1)}-unit leg`);
      assert.ok(whole >= 40, `${mobile ? "phone" : "desktop"} connector is only ${whole.toFixed(1)} units long`);
    }
  }
});
test("the phone overview's return connector runs clear of both rows", () => {
  const anchors = overviewAnchors(true);
  const turnY = overviewArrowPoints(true)[3][2].y;
  const above = Math.max(...anchors.slice(0, 4).map((anchor) => anchor.bottom.y));
  const below = Math.min(...anchors.slice(4).map((anchor) => anchor.top.y));
  // It used to run 7 units above the system window and read as a second top edge.
  assert.ok(turnY - above >= 18 && below - turnY >= 18, `${(turnY - above).toFixed(1)} above, ${(below - turnY).toFixed(1)} below`);
  near(turnY - above, below - turnY);
});
test("the hero overview row is centred in the drawing and stays inside it", () => {
  const anchors = overviewAnchors(false);
  const left = Math.min(...anchors.map((anchor) => anchor.left.x));
  const right = Math.max(...anchors.map((anchor) => anchor.right.x));
  // 1600-unit drawing: the system window used to end at 1682 and was cut off on 4:3 and 5:4 screens.
  assert.ok(left >= 20 && right <= 1580, `row spans ${left.toFixed(1)}..${right.toFixed(1)}`);
  assert.ok(Math.abs((left + right) / 2 - 800) <= 2, `row is centred on ${((left + right) / 2).toFixed(1)}`);
  // Neighbours are evenly spaced: every gap is within 2 units of the others.
  const gaps = anchors.slice(1).map((anchor, index) => anchor.left.x - anchors[index].right.x);
  assert.ok(Math.max(...gaps) - Math.min(...gaps) <= 2, `gaps ${gaps.map((gap) => gap.toFixed(1)).join(", ")}`);
  assert.ok(Math.min(...gaps) > OVERVIEW_ARROW_GAP * 2 + 40);
});
const rowExtent = (items: ReturnType<typeof overviewAnchors>) => [
  Math.min(...items.map((anchor) => anchor.left.x)),
  Math.max(...items.map((anchor) => anchor.right.x)),
];
test("both rows of the phone overview share one width", () => {
  const anchors = overviewAnchors(true);
  const [firstLeft, firstRight] = rowExtent(anchors.slice(0, 4));
  const [secondLeft, secondRight] = rowExtent(anchors.slice(4));
  assert.ok(Math.abs(firstLeft - secondLeft) <= 10 && Math.abs(firstRight - secondRight) <= 10);
});
test("earlier hero symbols never overlap each other or the active system window", () => {
  const extents = historyExtents();
  extents.slice(1).forEach((extent, index) => {
    const gap = extent.left - extents[index].right;
    assert.ok(gap >= 8, `${extents[index].key} and ${extent.key} are ${gap.toFixed(1)} units apart`);
  });
});
test("every hero stroke that is drawn on is short enough for its reveal", () => {
  // useHeroTimeline draws vector paths with a 420px dash at up to 1.19px per unit.
  const limit = 420 / 1.2;
  for (const d of [layerOutlines, layerBoundary, rasterGridLines]) {
    for (const length of subpathLengths(d)) assert.ok(length <= limit, `a ${length.toFixed(0)}-unit stroke exceeds ${limit}`);
  }
  const route = layerRoute.slice(1).reduce((sum, point, index) => sum + span(layerRoute[index], point), 0);
  assert.ok(route <= limit);
  // Grid lines use a 220px dash.
  assert.ok(Math.max(heroGrid.width, heroGrid.height) * 1.2 <= 220);
});
test("the hero layer stack keeps its planes apart and its content on them", () => {
  const { halfHeight, spacing, centre, halfWidth } = heroLayerStack;
  assert.ok(spacing > halfHeight * 2, "planes overlap");
  // The connector anchors are the middle plane's side corners.
  const layers = overviewAnchors(false)[3];
  near(layers.left.y, layers.right.y);
  for (const [points, y] of [[layerPoints, centre.y - spacing], [layerRoute, centre.y]] as const) {
    const plane = [planePoint(y, 0, 0), planePoint(y, 1, 0), planePoint(y, 1, 1), planePoint(y, 0, 1)];
    for (const point of points) assert.ok(insetWithin(point, plane) >= 3, `point ${point.x},${point.y} is on a plane edge`);
  }
  near(planePoint(centre.y, 1, 0).x, centre.x + halfWidth);
  // Route stops stay far enough apart for their rings to read separately at overview size.
  layerRoute.slice(1).forEach((stop, index) => assert.ok(span(layerRoute[index], stop) >= 30));
});
test("sidebar rows stay inside their sidebar in both system windows", () => {
  for (const row of heroSystemRows) {
    assert.ok(heroSystemFrame.x + 28 + row.left.line <= heroSystemPane.x - 6);
    assert.ok(heroSystemFrame.x + heroSystemFrame.width - HERO_SYSTEM_SIDEBAR + 28 + row.right.line <= heroSystemFrame.x + heroSystemFrame.width - 6);
  }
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
  const phoneLast = mobileSystemRows[mobileSystemRows.length - 1];
  near(mobileSystemRows[0].y - mobileSystemPane.y, mobileSystemPane.y + mobileSystemPane.height - (phoneLast.y + 7));
});
test("the workflow arrow points at the selected row of the system window", () => {
  const row = systemRows[SYSTEM_AXIS_ROW];
  near(row.y + SYSTEM_ROW_SIZE / 2, spatialOutput.y);
  assert.ok(row.left.selected);
  assert.equal(systemRows.filter((item) => item.left.selected).length, 1);
});
test("the PoliYoga window holds its content with equal margins", () => {
  const left = yogaCard.x - yogaWindow.x;
  const right = yogaWindow.x + yogaWindow.width - (yogaDatabaseX + yogaDatabase.inset + yogaDatabase.width);
  near(left, right);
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
test("no classifier node is left without a connection", () => {
  const connected = new Set(classifierEdges.flatMap((edge) => [edge.from, edge.to]));
  for (const id of Object.keys(classifierNodes)) assert.ok(connected.has(id), `node ${id} floats`);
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
