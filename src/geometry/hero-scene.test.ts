import assert from "node:assert/strict";
import { test } from "node:test";
import { heroCopy } from "../sections/Hero/hero.copy.ts";
import { coastlines } from "../sections/Hero/hero.coastlines.ts";
import { GLOBE, GLOBE_FOCUS, drawGlobe } from "../sections/Hero/hero.globe.ts";
import { HERO_PHASES, HERO_TIMING, HERO_VIEW, cameraAt, heroModel, onOrbit, phaseAt } from "../sections/Hero/hero.model.ts";
import {
  BRIDGE, DESTINATION, LAND, PLAN_FLAT, ROUTE_LENGTH, START, alongRiver, alongRoute, deckHeight, drawMountains, drawValley, houseCorner, houses, mountainFeet, onLand,
  riverCourse, routePlan, routePoints, trees,
} from "../sections/Hero/hero.valley.ts";
import { isSimplePolygon, pointInPolygon, polygonsIntersect, type XY } from "./polygon.ts";

const steps = Array.from({ length: 201 }, (_, index) => index / 200);
const distance = ([ax, ay]: readonly number[], [bx, by]: readonly number[]) => Math.hypot(bx - ax, by - ay);
const riverArea = (side: number): XY[] => [...alongRiver(-side), ...[...alongRiver(side)].reverse()];
/** How many points a path has, and how high on the page it reaches. */
const pointsIn = (path: string) => path.match(/[ML]/g)?.length ?? 0;
const topOf = (path: string) => Math.min(...Array.from(path.matchAll(/[ML]-?[\d.]+ (-?[\d.]+)/g), ([, y]) => Number(y)));
/** The separate lines of a path, as points. */
const linesIn = (path: string) => path.split(/(?=M)/).map((line) => Array.from(line.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g), ([, x, y]): XY => [Number(x), Number(y)]));
/** Distance of a point from a straight piece of a line. */
const toPiece = ([x, y]: XY, [ax, ay]: XY, [bx, by]: XY) => {
  const share = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
  return Math.hypot(ax + (bx - ax) * share - x, ay + (by - ay) * share - y);
};
const onTheLand = ([x, y]: XY) => Math.abs(x) / LAND.halfWidth + Math.abs(y) / LAND.halfDepth;

test("every value of the hero's scene is finite at every progress", () => {
  for (const progress of [...steps, -1, 2]) {
    for (const [key, attributes] of Object.entries(heroModel(Math.min(1, Math.max(0, progress))))) {
      for (const [name, value] of Object.entries(attributes)) {
        assert.ok(typeof value === "string" ? value.length > 0 && !/NaN|Infinity|undefined|e-\d/.test(value) : Number.isFinite(value), `${key}.${name} at ${progress}: ${value}`);
      }
    }
  }
  const { globe, valley } = { globe: drawGlobe(), valley: drawValley() };
  assert.doesNotMatch(JSON.stringify([globe, valley]), /NaN|Infinity|null/);
});

test("the scene depends on progress alone, so it runs backwards as it runs forwards", () => {
  const forwards = steps.map((progress) => JSON.stringify(heroModel(progress)));
  for (let index = steps.length - 1; index >= 0; index -= 1) assert.equal(JSON.stringify(heroModel(steps[index])), forwards[index], `at ${steps[index]}`);
  // Every picture has the same parts: nothing is left standing from an earlier one.
  const parts = Object.keys(heroModel(0));
  for (const progress of steps) assert.deepEqual(Object.keys(heroModel(progress)), parts);
});

test("the camera never cuts: between two neighbouring moments nothing jumps", () => {
  let before = cameraAt(0);
  for (const progress of steps.slice(1)) {
    const now = cameraAt(progress);
    assert.ok(Math.abs(now.x - before.x) < 2 && Math.abs(now.y - before.y) < 3, `the land jumps at ${progress}`);
    assert.ok(now.size >= before.size && now.size / before.size < 1.05, `the land's size jumps at ${progress}`);
    assert.ok(now.lift >= before.lift && now.lift - before.lift < 0.03, `the mountains jump at ${progress}`);
    before = now;
  }
});

test("the scene is complete before its end and rests there", () => {
  const end = JSON.stringify(heroModel(1));
  for (const [name, [from, to]] of Object.entries(HERO_TIMING)) assert.ok(from >= 0 && from < to && to <= 0.92, name);
  for (const progress of [0.93, 0.96, 0.99]) assert.equal(JSON.stringify(heroModel(progress)), end);
  const last = heroModel(1);
  assert.equal(last["route-line"]["stroke-dashoffset"], 0);
  assert.equal(last["straight-line"].opacity, 0);
  for (const gone of ["globe", "orbit", "frame", "beam", "satellite", "route-head"]) assert.equal(last[gone].visibility, "hidden", gone);
});

test("the two places keep their sides of the river throughout", () => {
  for (const progress of steps) {
    const frame = heroModel(progress);
    const [start, destination] = ["start", "destination"].map((key) => Number(/translate\((-?[\d.]+)/.exec(String(frame[key].transform))?.[1]));
    const { x, size } = cameraAt(progress);
    assert.ok(start < x - 30 * size && destination > x + 60 * size, `at ${progress}`);
    assert.ok(start > 0 && destination < HERO_VIEW.width);
  }
});

test("the first scroll already moves the picture, and the straight connection stays until the river is understood", () => {
  // One notch of a wheel is about a twelfth of the way on a desk.
  assert.ok(cameraAt(0.08).size / cameraAt(0).size > 1.4);
  assert.ok(distance([onOrbit(0).x, onOrbit(0).y], [onOrbit(0.1).x, onOrbit(0.1).y]) > 5);
  assert.ok(Number(heroModel(HERO_TIMING.rises[1] - 0.1)["straight-line"].opacity) > 0.85);
  // The route is only drawn once the bridge stands.
  assert.ok(HERO_TIMING.route[0] >= HERO_TIMING.road[1]);
});

test("the route connects both places in one line, along the road and over the middle of the bridge", () => {
  assert.deepEqual(routePlan[0].slice(0, 2), START);
  assert.deepEqual(routePlan[routePlan.length - 1].slice(0, 2), DESTINATION);
  assert.ok(distance(alongRoute(0), onLand(...START)) < 1e-6 && distance(alongRoute(1), onLand(...DESTINATION)) < 1e-6);
  for (let index = 1; index < routePoints.length; index += 1) assert.ok(distance(routePoints[index - 1], routePoints[index]) < 12, `a gap at ${index}`);
  assert.ok(ROUTE_LENGTH > distance(routePoints[0], routePoints[routePoints.length - 1]));
  // The road runs into the deck and out of it without a corner.
  for (let index = 2; index < routePoints.length; index += 1) {
    const [a, b, c] = routePoints.slice(index - 2, index + 1);
    const turn = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]);
    assert.ok(Math.abs(turn) < 0.3, `the route bends by ${turn} at ${b}`);
  }

  // Wherever the route is over the water, it is on the deck and above it.
  const river = riverArea(1);
  const overWater = routePlan.filter(([x, y]) => pointInPolygon([x, y], river));
  assert.ok(overWater.length >= 8);
  for (const [x, y, z] of overWater) {
    assert.equal(y, BRIDGE.middle);
    assert.ok(Math.abs(x) < BRIDGE.archHalf && z === deckHeight(x) && z > BRIDGE.arch, `x ${x}`);
  }
  assert.ok(BRIDGE.back < BRIDGE.middle && BRIDGE.middle < BRIDGE.front);
  // The straight connection does cross open water.
  assert.ok(pointInPolygon([riverCourse.reduce((a, b) => (Math.abs(b[1] - START[1]) < Math.abs(a[1] - START[1]) ? b : a))[0], START[1]], river));
});

test("the river is one simple shape, and the bridge reaches from bank to bank", () => {
  const river = riverArea(1);
  assert.ok(isSimplePolygon(river));
  for (const side of [-1, 1]) {
    for (const [x, y] of alongRiver(side)) if (y > BRIDGE.back - 4 && y < BRIDGE.front + 4) assert.ok(Math.abs(x) < BRIDGE.archHalf, `the bank at ${x} ${y}`);
  }
});

test("houses, trees and mountains stand on the land, clear of the road, the water and each other", () => {
  const river = riverArea(1.15);
  const feet = mountainFeet();
  const plots = houses.map(({ at, width, depth }): XY[] => [houseCorner(at, 0, 0), houseCorner(at, width, 0), houseCorner(at, width, depth), houseCorner(at, 0, depth)]);
  plots.forEach((plot, index) => {
    for (const corner of plot) {
      assert.ok(onTheLand(corner) < 0.97, `house ${index} leaves the land`);
      for (const [x, y] of routePlan) assert.ok(distance([corner[0], corner[1] * PLAN_FLAT], [x, y * PLAN_FLAT]) > 12, `house ${index} stands on the road`);
    }
    plots.slice(index + 1).forEach((other) => assert.ok(!polygonsIntersect(plot, other), `house ${index} stands in another`));
  });
  trees.forEach(({ at }, index) => {
    assert.ok(onTheLand(at) < 0.97, `tree ${index} leaves the land`);
    assert.ok(!pointInPolygon(at, river), `tree ${index} stands in the water`);
    // A tree is up to 22 high and 7 to either side: neither its trunk nor its top may touch the road.
    for (const [x, y, z] of routePlan) {
      const [roadX, roadY] = onLand(x, y, z);
      const [treeX, treeY] = onLand(...at);
      assert.ok(Math.abs(roadX - treeX) > 12 || roadY > treeY + 7 || roadY < treeY - trees[index].height - 6, `tree ${index} stands on the road`);
    }
    for (const plot of plots) assert.ok(!pointInPolygon(at, plot), `tree ${index} stands in a house`);
    for (const foot of feet) assert.ok(!pointInPolygon(at, foot), `tree ${index} stands on a mountain`);
  });
  for (const foot of feet) {
    assert.ok(foot.every((point) => onTheLand(point) < 1 && !pointInPolygon(point, river)), "a mountain leaves the land");
  }
});

test("a mountain hides what stands behind it, and shows everything on a flat map", () => {
  for (const [index, flat] of drawMountains(PLAN_FLAT, 0).entries()) {
    const risen = drawMountains(PLAN_FLAT, 1)[index];
    assert.ok(pointsIn(risen.fine + risen.strong) < pointsIn(flat.fine + flat.strong) * 0.85);
    assert.ok(topOf(risen.ridge) < topOf(flat.ridge) - 40, "it does not rise");
    // The outline has no spikes: away from the ground it never turns by more than a right angle.
    const ridge = Array.from(risen.ridge.split(/(?=M)/)[0].matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g), ([, x, y]): XY => [Number(x), Number(y)]);
    for (let at = 2; at < ridge.length - 2; at += 1) {
      const [a, b, c] = [ridge[at - 1], ridge[at], ridge[at + 1]];
      if (b[1] > topOf(flat.ridge)) continue;
      assert.ok((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) > 0, `mountain ${index} has a spike at ${b}`);
    }
  }
});

test("while the mountains rise, every contour line ends at an edge that hides it", () => {
  for (const progress of [0.36, 0.4, 0.42, 0.44, 0.46, 0.48, 0.52, 1]) {
    const { tall, lift } = cameraAt(progress);
    for (const { ridge, strong, fine } of drawMountains(tall, lift)) {
      const edges = linesIn(ridge);
      for (const line of [...linesIn(strong), ...linesIn(fine)]) {
        if (line.length < 2 || distance(line[0], line[line.length - 1]) < 1) continue;
        for (const end of [line[0], line[line.length - 1]]) {
          const away = Math.min(...edges.flatMap((edge) => edge.slice(1).map((point, index) => toPiece(end, edge[index], point))));
          assert.ok(away < 5, `at ${progress} a line ends ${away} units away from any edge, at ${end}`);
        }
      }
    }
  }
});

test("the globe shows the place the camera moves in on, and nothing beyond its rim", () => {
  assert.ok(distance([GLOBE.x, GLOBE.y], [GLOBE_FOCUS.x, GLOBE_FOCUS.y]) < GLOBE.radius / 2);
  for (const ring of coastlines) assert.deepEqual(ring[0], ring[ring.length - 1], "a coast is not closed");
  const { graticule, coast, land, dots } = drawGlobe();
  // A small globe shows half of the dots, spread evenly.
  const [half, rest] = dots.map((path) => path.match(/M/g)?.length ?? 0);
  assert.ok(half > 300 && Math.abs(half - rest) < half * 0.05, `${half} and ${rest} dots`);
  for (const path of [graticule, coast, land, ...dots]) {
    for (const [, x, y] of path.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) assert.ok(distance([Number(x), Number(y)], [GLOBE.x, GLOBE.y]) <= GLOBE.radius + 0.2);
  }
});

test("the three parts of the story are named in every language, in order", () => {
  assert.deepEqual([0, 0.29, 0.3, 0.6, 0.625, 1].map(phaseAt), [0, 0, 1, 1, 2, 2]);
  assert.equal(HERO_PHASES.length, 3);
  const names = Object.values(heroCopy).flatMap(({ phases }) => [...phases]);
  assert.equal(names.length, 9);
  assert.equal(new Set(names).size, 9);
  for (const { phases, illustration } of Object.values(heroCopy)) {
    for (const phase of phases) assert.ok(phase.length <= 18, phase);
    assert.ok(illustration.length > 80 && illustration.length < 200);
  }
});
