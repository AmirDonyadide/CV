import assert from "node:assert/strict";
import { test } from "node:test";
import {
  bounds, isSimplePolygon, pointInPolygon, polygonArea, polygonPath, polygonsIntersect, segmentsCross, signedArea, type XY,
} from "./polygon.ts";
import { SCENE_STOPS } from "../scenes/progress.ts";
import { sceneIds, sceneSizes } from "../scenes/scenes.registry.ts";
import { aggregateModel, gap, leftBuilding, mergedFootprint, rightBuilding } from "../scenes/nl2map/aggregate.model.ts";
import { detachedGarage, editModel } from "../scenes/nl2map/edit.model.ts";
import { garage, garageLink, garageOwner, housePaths, houses, removeModel } from "../scenes/nl2map/remove.model.ts";
import {
  cornerCounts, detailedOutline, detailedPath, mainShape, offsetMarks, outlineAt, simplifiedPath, simplifyModel,
} from "../scenes/nl2map/simplify.model.ts";
import { DIVIDER_STOPS, compareModel, dividerAt } from "../scenes/se4g/compare.model.ts";
import { MAP_WINDOW, indicatorModel, mapCentre, mapView, panelRows, scenarioCells } from "../scenes/se4g/indicator.model.ts";
import { locateModel, viewAt } from "../scenes/se4g/locate.model.ts";
import {
  VALLEY_SIZE, buildings, buildingsInExtent, inMunicipality, municipality, municipalityBuildings, onStage, regionView,
  intersectsExtent, river, scenarioExtent, townView, venue,
} from "../scenes/se4g/valley.geometry.ts";
import { exposureCounts, settlementMarks } from "../scenes/landslide/exposure.model.ts";
import {
  layersModel, onPlane, planeMisalignment, planeOffset, planeSpacing, planes, stackPlacement,
} from "../scenes/landslide/layers.model.ts";
import {
  CHART, MAP as PROFILE_MAP, SAMPLE_STOPS, TRANSECT_Y, X_A, X_B, profileModel, sampleShare, toMap, xOf, yOf,
} from "../scenes/landslide/profile.model.ts";
import {
  CONTOUR_LEVELS, ELEVATION_RANGE, GRID, TRANSECT, cells, contours, elevation, exposedSettlements, inSusceptibleZone,
  landUse, profile, profileElevation, score, scoreClass, settlements, slope, summit, susceptibleZone, transectCrossings,
  transectPoint,
} from "../scenes/landslide/terrain.geometry.ts";
import {
  AXIS, CLASSIFIER, MOVING, TILE, classifierModel, examples, groupBoxes, rankInGroup, targetOf, tileAt,
} from "../scenes/additional/classifier.model.ts";
import {
  CHANGE_PERCENT, MASK_GRID, applyChange, isSelected, maskCounts, maskPolygon, rasterCells,
} from "../scenes/additional/mask.model.ts";
import {
  FOLLOWED, GRID_SPAN, MISSING_CELL, NDVI_GRID, ZERO_CELL, bandCells, followedCell, followedIndex, indexCells, ndvi,
  ndviModel,
} from "../scenes/additional/ndvi.model.ts";
import { PADDING, REFLOW_STAGE, layoutAt, layouts, reflowModel, type Box } from "../scenes/additional/reflow.model.ts";
import { classifierCopy } from "../scenes/copy/classifier-sort.copy.ts";

const near = (actual: number, expected: number, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not ${expected}`);
const stops = SCENE_STOPS;
const samples = Array.from({ length: 301 }, (_, index) => index / 300);
const numbers = (text: string) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
const overlap = (a: Box, b: Box) =>
  a.x < b.x + b.width - 0.01 && b.x < a.x + a.width - 0.01 && a.y < b.y + b.height - 0.01 && b.y < a.y + a.height - 0.01;
/** The y values of the corners an outline has on the vertical line at `x`. */
const wall = (outline: readonly XY[], x: number) => new Set(outline.filter(([px]) => px === x).map(([, y]) => y));
const indexCellsOfKind = (kind: string) => indexCells.filter((cell) => cell.index.kind === kind).map(({ column, row }) => ({ column, row }));
const cellSquare = (cell: { x: number; y: number }): XY[] => [
  [cell.x, cell.y], [cell.x + MASK_GRID.cell, cell.y], [cell.x + MASK_GRID.cell, cell.y + MASK_GRID.cell], [cell.x, cell.y + MASK_GRID.cell],
];
const paintedCard = (progress: number, index: number) => reflowModel(progress)[`card-${index}`];
const kindsInGroup = (name: string) => new Set(examples.filter((example) => example.group === name).map((example) => example.kind));
/** Whether a box lies across the vertical line at `x`. */
const cutBy = (box: Box, x: number) => box.x < x && box.x + box.width > x;
const tileBox = (index: number, progress: number): Box => {
  const tile = tileAt(index, progress);
  return { x: tile.x - (TILE.width / 2) * tile.scale, y: tile.y - (TILE.height / 2) * tile.scale, width: TILE.width * tile.scale, height: TILE.height * tile.scale };
};
/** Distance from a point to a polyline. */
function distanceToLine([x, y]: XY, line: readonly XY[]): number {
  let best = Infinity;
  for (let index = 0; index < line.length - 1; index += 1) {
    const [ax, ay] = line[index];
    const [bx, by] = line[index + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  }
  return best;
}

test("every scene has a drawing size", () => {
  for (const id of sceneIds) {
    const [width, height] = sceneSizes[id];
    assert.equal(width, 720, `${id} is not drawn 720 units wide`);
    assert.ok(height >= 280 && height <= 500, `${id} is ${height} units high`);
  }
});

// --- NL2MAP ---------------------------------------------------------------------------------

test("the homepage removes a separate garage while simplifying the same L as the case study", () => {
  assert.ok(isSimplePolygon(detachedGarage));
  assert.ok(!polygonsIntersect(detailedOutline, detachedGarage));
  const [before, marked, during, after] = stops.map(editModel);
  assert.equal(before.walls.d, detailedPath);
  assert.equal(marked.hatch.opacity, 1);
  assert.equal(marked.walls.d, before.walls.d);
  assert.ok(Number(during.garage.opacity) > 0 && Number(during.garage.opacity) < 1);
  assert.notEqual(during.walls.d, detailedPath);
  assert.notEqual(during.walls.d, simplifiedPath);
  assert.equal(after.walls.d, simplifiedPath);
  assert.equal(after.garage.opacity, 0);
  assert.equal(after.erased.opacity, 1);
  assert.deepEqual(stops.map((p) => Number(editModel(p).count.text)), [detailedOutline.length, detailedOutline.length, 18, mainShape.length]);
  for (const p of samples) {
    const frame = editModel(p);
    assert.equal(frame["garage-change"].opacity, Number(frame.garage.opacity === 0));
    assert.equal(frame.walls.d, frame.selected.d);
  }
});

test("1A shows three distinct houses and one detached garage", () => {
  assert.equal(houses.length, 3);
  assert.equal(new Set(houses.map((house) => house.id)).size, 3);
  // Distinct footprints: no two houses share their corner count and area.
  const shapes = houses.map((house) => `${house.outline.length}:${polygonArea(house.outline)}`);
  assert.equal(new Set(shapes).size, 3);
  for (const house of houses) {
    assert.ok(isSimplePolygon(house.outline), `${house.id} crosses itself`);
    assert.ok(!polygonsIntersect(house.outline, garage), `${house.id} overlaps the garage`);
  }
  houses.forEach((house, index) => houses.slice(index + 1).forEach((other) =>
    assert.ok(!polygonsIntersect(house.outline, other.outline), `${house.id} overlaps ${other.id}`)));

  // The garage belongs to one house and stands clear of it.
  const owner = houses.find((house) => house.id === garageOwner);
  assert.ok(owner);
  const [from, to] = garageLink;
  assert.ok(owner.outline.some(([x, y]) => x === from[0] && y === from[1]), "the link starts on the owner's outline");
  assert.ok(garage.some(([x, y]) => x === to[0] && y === to[1]), "the link ends on the garage");
  assert.ok(bounds(garage).minY - bounds(owner.outline).maxY >= 20, "the garage is detached");
});

test("1A removes the garage and never paints the houses", () => {
  const houseIds = new Set(houses.map((house) => house.id));
  for (const progress of samples) {
    for (const key of Object.keys(removeModel(progress))) assert.ok(!houseIds.has(key) && !key.startsWith("house"), `${key} is painted`);
  }
  // The houses are drawn from constants that no progress value reaches.
  assert.deepEqual(housePaths.map((house) => house.d), houses.map((house) => polygonPath(house.outline)));
  assert.equal(removeModel(stops[0]).garage.opacity, 1);
  assert.equal(removeModel(stops[0]).target.opacity, 0);
  assert.equal(removeModel(stops[2]).target.opacity, 1);
  assert.equal(removeModel(stops[2]).garage.opacity, 1);
  assert.equal(removeModel(stops[3]).garage.opacity, 0);
  assert.equal(removeModel(stops[3]).target.opacity, 0);
  assert.equal(removeModel(stops[3]).ghost.opacity, 1);
});

test("1B simplifies the outline and keeps the building's shape", () => {
  assert.deepEqual(cornerCounts, { detailed: 30, simplified: 6, offsets: 6 });
  assert.equal(offsetMarks.length, 12);
  for (const amount of [0, 0.25, 0.5, 0.75, 1]) {
    const outline = outlineAt(amount);
    assert.equal(outline.length, 30, "the outline keeps its corner count while it changes");
    assert.ok(isSimplePolygon(outline), `the outline crosses itself at ${amount}`);
  }
  // Every corner of the main shape, the recess included, is a corner of the detailed outline, in the same order.
  const kept = detailedOutline.filter(([x, y]) => mainShape.some(([mx, my]) => mx === x && my === y));
  assert.deepEqual(kept, mainShape);
  assert.ok(mainShape.some(([x, y]) => x === 410 && y === 220), "the recess corner is part of the main shape");
  assert.equal(Math.sign(signedArea(detailedOutline)), Math.sign(signedArea(mainShape)), "orientation is kept");
  // The offsets are small: removing them changes the area by under 4 %, and the extent by no more than their depth.
  const change = Math.abs(polygonArea(detailedOutline) - polygonArea(mainShape)) / polygonArea(mainShape);
  assert.ok(change < 0.04, `area changes by ${(change * 100).toFixed(2)} %`);
  near(polygonArea(outlineAt(0)), polygonArea(mainShape));
  const before = bounds(detailedOutline);
  const after = bounds(mainShape);
  for (const side of ["minX", "minY", "maxX", "maxY"] as const) assert.ok(Math.abs(before[side] - after[side]) <= 16);

  assert.equal(simplifyModel(stops[0]).outline.d, detailedPath);
  assert.equal(simplifyModel(stops[2]).outline.d, detailedPath, "the outline is unchanged until the operation is applied");
  assert.equal(simplifyModel(stops[3]).outline.d, polygonPath(outlineAt(0)));
  assert.equal(simplifiedPath, polygonPath(mainShape));
});

test("1C merges two buildings into one outline without a seam", () => {
  for (const outline of [leftBuilding, rightBuilding, mergedFootprint, gap]) assert.ok(isSimplePolygon(outline));
  assert.ok(!polygonsIntersect(leftBuilding, rightBuilding), "the buildings start apart");
  // The facing walls are the same length and a narrow gap apart.
  assert.deepEqual(wall(leftBuilding, 338), wall(rightBuilding, 356));
  assert.equal(wall(leftBuilding, 338).size, 2);
  assert.equal(bounds(gap).width, 18);
  // One footprint: the areas add up, and neither facing wall is left inside it.
  assert.equal(polygonArea(mergedFootprint), polygonArea(leftBuilding) + polygonArea(rightBuilding) + polygonArea(gap));
  assert.ok(mergedFootprint.every(([x]) => x !== 338 && x !== 356), "a facing wall survives in the merged outline");
  const corners = [...leftBuilding, ...rightBuilding];
  assert.ok(mergedFootprint.every(([x, y]) => corners.some(([cx, cy]) => cx === x && cy === y)), "the merge invents a corner");
  assert.deepEqual(bounds(mergedFootprint), bounds(corners));
  assert.equal(aggregateModel(stops[0]).pair.opacity, 1);
  assert.equal(aggregateModel(stops[3]).pair.opacity, 0);
  assert.equal(aggregateModel(stops[3]).merged.opacity, 1);
});

// --- SE4G -----------------------------------------------------------------------------------

test("the valley's buildings are separate objects with one identity in every chapter", () => {
  assert.equal(buildings.length, 18);
  assert.equal(new Set(buildings.map((item) => item.id)).size, 18);
  for (const item of buildings) {
    assert.ok(isSimplePolygon(item.outline));
    assert.ok(pointInPolygon(item.centre, item.outline));
    for (const [x, y] of item.outline) assert.ok(x > 0 && x < VALLEY_SIZE.width && y > 0 && y < VALLEY_SIZE.height, `${item.id} leaves the map`);
    // No building stands in the river.
    for (let corner = 0; corner < item.outline.length; corner += 1) {
      for (let index = 0; index < river.length - 1; index += 1) {
        assert.ok(!segmentsCross(item.outline[corner], item.outline[(corner + 1) % item.outline.length], river[index], river[index + 1]));
      }
    }
  }
  buildings.forEach((item, index) => buildings.slice(index + 1).forEach((other) =>
    assert.ok(!polygonsIntersect(item.outline, other.outline), `${item.id} overlaps ${other.id}`)));
});

test("no building is cut by the edge of a map that shows the valley", () => {
  // The region and the town on the full stage, and the window of the indicator example.
  const frames: { name: string; width: number; height: number; place: (point: XY) => XY }[] = [
    { name: "region view", ...VALLEY_SIZE, place: (point) => onStage(point, regionView) },
    { name: "town view", ...VALLEY_SIZE, place: (point) => onStage(point, townView) },
    { name: "indicator window", width: MAP_WINDOW.width, height: MAP_WINDOW.height, place: (point) => onStage(point, mapView, [mapCentre[0], mapCentre[1]]) },
  ];
  for (const frame of frames) {
    for (const item of buildings) {
      // How far each corner is inside the frame; negative when it is outside.
      const inside = item.outline.map(frame.place).map(([x, y]) => Math.min(x, frame.width - x, y, frame.height - y));
      const whollyInside = Math.min(...inside) >= 2;
      const whollyOutside = Math.max(...inside) <= -2;
      assert.ok(whollyInside || whollyOutside, `${item.id} is cut by the edge of the ${frame.name}`);
    }
  }
  // Every building is on the regional map, and the town view shows the whole town.
  assert.ok(buildings.every((item) => item.outline.every((point) => { const [x, y] = onStage(point, regionView); return x > 2 && x < 718 && y > 2 && y < 418; })));
  for (const item of buildings.filter(inMunicipality)) {
    assert.ok(item.outline.every((point) => { const [x, y] = onStage(point, townView); return x > 2 && x < 718 && y > 2 && y < 418; }), `${item.id} of the town is outside the town view`);
  }
});

test("2A marks the buildings that share area with the schematic extent, by one rule", () => {
  assert.ok(isSimplePolygon(scenarioExtent));
  // The extent follows the river through the town.
  for (const index of [16, 20, 24, 28]) assert.ok(pointInPolygon(river[index], scenarioExtent));
  assert.deepEqual(buildingsInExtent, ["b01", "b02", "b03", "b10", "b11", "b12"]);
  assert.equal(municipalityBuildings.length, 14);
  assert.ok(buildingsInExtent.every((id) => municipalityBuildings.includes(id)));
  for (const item of buildings) {
    const anyCornerInside = item.outline.some((corner) => pointInPolygon(corner, scenarioExtent));
    // A second reading of the same rule: a corner inside the extent always means the building is marked,
    // and an unmarked building has every corner outside it.
    if (anyCornerInside) assert.ok(intersectsExtent(item), `${item.id} has a corner in the extent and is not marked`);
    if (!intersectsExtent(item)) assert.ok(!anyCornerInside);
    assert.equal(inMunicipality(item), pointInPolygon(item.centre, municipality));
  }
  assert.ok(pointInPolygon(venue, municipality), "the venue is in the selected municipality");
  assert.ok(!pointInPolygon(venue, scenarioExtent), "the venue stands outside the extent");
  assert.ok(buildings.every((item) => !pointInPolygon(venue, item.outline)));
});

test("2A zooms from the region to the town and keeps what it marks on stage", () => {
  assert.deepEqual(viewAt(0), regionView);
  assert.deepEqual(viewAt(1), townView);
  assert.ok(townView.scale > regionView.scale);
  const marked = buildings.filter(intersectsExtent).flatMap((item) => item.outline);
  for (const point of [...scenarioExtent, ...marked, venue]) {
    const [x, y] = onStage(point, townView);
    assert.ok(x > 20 && x < VALLEY_SIZE.width - 20 && y > 20 && y < VALLEY_SIZE.height - 20, `${x.toFixed(0)},${y.toFixed(0)} is off stage`);
  }
  // The zoom is over before the extent appears, and the extent is there before anything is marked.
  assert.equal(locateModel(stops[1]).extent.opacity, 0);
  assert.equal(locateModel(stops[2]).extent.opacity, 1);
  // The buildings are marked one by one, and the count says how many are: whole numbers that only grow.
  let last = 0;
  for (const progress of samples) {
    const frame = locateModel(progress);
    const shown = buildingsInExtent.filter((id) => frame[`marked-${id}`].opacity === 1).length;
    assert.equal(frame.marked.text, String(shown));
    assert.ok(shown >= last);
    last = shown;
  }
  assert.equal(locateModel(stops[2]).marked.text, "0");
  assert.equal(last, buildingsInExtent.length);
  assert.equal(locateModel(stops[1]).map.transform, locateModel(stops[3]).map.transform, "the map moves after the zoom");
});

test("2C moves only the divider", () => {
  SCENE_STOPS.forEach((stop, index) => near(dividerAt(stop), DIVIDER_STOPS[index] * VALLEY_SIZE.width, 1e-6));
  let previous = -Infinity;
  for (const progress of samples) {
    const frame = compareModel(progress);
    assert.deepEqual(new Set(Object.keys(frame)), new Set(["divider", "label-base", "label-scenario", "reveal", "shown"]));
    const x = dividerAt(progress);
    assert.ok(x >= previous, "the divider moves one way");
    previous = x;
    near(Number(frame.reveal.width), x, 1e-6);
    near(numbers(String(frame.divider.transform))[0], x, 0.006);
    assert.ok(x > 0 && x < VALLEY_SIZE.width);
  }
  // A label is hidden while its side of the divider is too narrow for it.
  assert.equal(compareModel(stops[0])["label-scenario"].opacity, 0);
  assert.equal(compareModel(stops[0])["label-base"].opacity, 1);
  assert.equal(compareModel(stops[3])["label-scenario"].opacity, 1);
  assert.equal(compareModel(stops[3])["label-base"].opacity, 0);
});

test("2B lists three indicators with three scenario cells each, and no values", () => {
  assert.deepEqual(panelRows.map((row) => row.id), ["population", "buildings", "business"]);
  panelRows.forEach((row, index) => {
    assert.ok(row.x >= MAP_WINDOW.width + 20, "the panel stands beside the map");
    assert.ok(row.x + row.width <= 712);
    if (index > 0) assert.ok(row.y >= panelRows[index - 1].y + panelRows[index - 1].height + 10);
    const cellsOfRow = scenarioCells(row);
    assert.equal(cellsOfRow.length, 3);
    for (const cell of cellsOfRow) assert.ok(cell.x >= row.x && cell.x + cell.size <= row.x + row.width && cell.y + cell.size <= row.y + row.height);
  });
  // Nothing in the frame is a number to read: only opacities, positions and a dash offset.
  for (const progress of samples) {
    for (const [key, node] of Object.entries(indicatorModel(progress))) {
      assert.ok(!("text" in node), `${key} paints text`);
    }
  }
});

// --- Landslide --------------------------------------------------------------------------------

test("contours, profile and slope come from one surface", () => {
  for (let u = 0; u <= 1.0001; u += 0.02) {
    for (let v = 0; v <= 1.0001; v += 0.02) {
      const height = elevation(u, v);
      assert.ok(height >= ELEVATION_RANGE.min && height <= ELEVATION_RANGE.max, `elevation ${height} at ${u},${v}`);
    }
  }
  assert.equal(contours.length, CONTOUR_LEVELS.length);
  for (const { level, lines } of contours) {
    assert.ok(lines.length >= 1, `no contour at ${level}`);
    for (const line of lines) for (const [u, v] of line) near(elevation(u, v), level, 0.002);
  }
  // The summit is the highest ground of its neighbourhood and has no slope to speak of.
  assert.ok(elevation(...summit) > 0.9);
  assert.ok(slope(...summit) < slope(summit[0] + 0.15, summit[1]) / 4);

  assert.equal(profile.length, 91);
  for (const [share, height] of profile) assert.equal(height, elevation(...transectPoint(share)));
  assert.equal(transectPoint(0)[0], TRANSECT.from);
  assert.equal(transectPoint(1)[0], TRANSECT.to);
});

test("3B draws the profile under the map on one horizontal scale", () => {
  // Where the transect crosses a contour on the map, the profile is at that contour's height.
  assert.equal(transectCrossings.length, 12);
  // Every contour is a closed ring inside the map frame: none runs out through an edge.
  for (const { lines } of contours) for (const line of lines) near(Math.hypot(line[0][0] - line[line.length - 1][0], line[0][1] - line[line.length - 1][1]), 0, 1e-6);
  for (const { level, share } of transectCrossings) {
    near(profileElevation(share), level, 1e-4);
    const lines = contours.find((item) => item.level === level)?.lines ?? [];
    const distance = Math.min(...lines.map((line) => distanceToLine(transectPoint(share), line)));
    assert.ok(distance < 0.002, `the ${level} contour is ${distance.toFixed(4)} away from the transect crossing`);
  }
  for (const share of [0, 0.25, 0.5, 1]) near(xOf(share), toMap(transectPoint(share))[0]);
  assert.equal(X_A, xOf(0));
  assert.equal(X_B, xOf(1));
  assert.ok(CHART.top > PROFILE_MAP.y + PROFILE_MAP.height, "the chart sits under the map");
  near(yOf(ELEVATION_RANGE.max), CHART.top);
  near(yOf(ELEVATION_RANGE.min), CHART.bottom);
  assert.ok(yOf(0.8) < yOf(0.3), "higher ground is drawn higher");

  SCENE_STOPS.forEach((stop, index) => near(sampleShare(stop), SAMPLE_STOPS[index], 1e-9));
  let previous = -1;
  for (const progress of samples) {
    const share = sampleShare(progress);
    assert.ok(share >= previous);
    previous = share;
    // The sample point, its guide and its place on the profile are in one vertical line.
    const frame = profileModel(progress);
    const [sampleX, sampleY] = numbers(String(frame.sample.transform));
    const [pointX, pointY] = numbers(String(frame["profile-point"].transform));
    const [guideX, guideTop, guideBottom] = numbers(String(frame.guide.d));
    assert.equal(sampleX, pointX);
    assert.equal(guideX, sampleX);
    near(sampleY, TRANSECT_Y, 0.006);
    near(guideTop, TRANSECT_Y, 0.006);
    assert.equal(guideBottom, pointY);
    near(pointY, yOf(profileElevation(share)), 0.006);
    // The profile is revealed up to the sample point.
    near(Number(frame["profile-reveal"].width), sampleX - X_A + 1, 1e-9);
  }
});

test("3A brings three planes into register on their corners and on the summit", () => {
  assert.deepEqual(planes.map((plane) => plane.id), ["terrain", "slope", "use"]);
  assert.deepEqual(stops.map((stop) => planeSpacing(stop)), [84, 40, 9, 9]);
  assert.deepEqual(stops.map((stop) => planeMisalignment(stop)), [1, 1, 0, 0]);
  let previous = Infinity;
  for (const progress of samples) {
    assert.ok(planeSpacing(progress) <= previous, "the planes only come closer");
    previous = planeSpacing(progress);
  }
  // Out of line at first; in register from the third stop on.
  assert.ok(planes.some((plane) => planeOffset(plane, stops[0])[0] !== 0));
  for (const stop of [stops[2], stops[3]]) for (const plane of planes) near(planeOffset(plane, stop)[0], 0);
  const guides = (progress: number) => String(layersModel(progress).guides.d).split("M").filter(Boolean).map(numbers);
  assert.equal(guides(stops[2]).length, 4, "three corners and the summit");
  for (const [x1, , x2, , x3] of guides(stops[2])) assert.ok(x1 === x2 && x2 === x3, "a guide is not vertical in register");
  assert.ok(guides(stops[0]).some(([x1, , x2]) => x1 !== x2), "the planes start out of line");

  // The result is centred and enlarged, and still inside the drawing.
  assert.deepEqual(stackPlacement(stops[2]), { x: 300, scale: 1 });
  const placement = stackPlacement(stops[3]);
  assert.equal(placement.x, 360);
  const [centreX, centreY] = onPlane([0.5, 0.5]);
  const spacing = planeSpacing(stops[3]);
  for (const corner of [[0, 0], [1, 0], [1, 1], [0, 1]] as XY[]) {
    const [x, y] = onPlane(corner);
    const placedX: number = placement.x + (x - centreX) * placement.scale;
    for (const lift of [-spacing, spacing]) {
      const placedY: number = centreY + (y + lift - centreY) * placement.scale;
      assert.ok(placedX >= 40 && placedX <= 680 && placedY >= 40 && placedY <= 360, `${placedX.toFixed(0)},${placedY.toFixed(0)} leaves the stage`);
    }
  }
});

test("the illustrative score has three classes and follows slope and cover", () => {
  assert.equal(cells.length, GRID.columns * GRID.rows);
  const counts = [0, 0, 0];
  for (const cell of cells) counts[scoreClass(score(cell.u, cell.v))] += 1;
  assert.deepEqual(counts, [47, 35, 14]);
  for (const cell of cells) {
    const value = score(cell.u, cell.v);
    assert.ok(value >= 0 && value <= 1);
  }
  // Same slope, more forest: a lower score. Flat ground scores close to nothing.
  assert.ok(score(...summit) < 0.05);
  assert.deepEqual(new Set(cells.map((cell) => landUse(cell.u, cell.v))), new Set(["forest", "open", "built"]));
});

test("3C counts exactly three settlements inside the zone, by the score and by the drawn outline", () => {
  assert.equal(settlements.length, 8);
  assert.deepEqual(exposedSettlements, ["s6", "s7", "s8"]);
  assert.deepEqual(exposureCounts, { n: 3, total: 8 });
  assert.ok(susceptibleZone.length >= 1);
  for (const loop of susceptibleZone) near(Math.hypot(loop[0][0] - loop[loop.length - 1][0], loop[0][1] - loop[loop.length - 1][1]), 0, 1e-6);
  for (const settlement of settlements) {
    const insideOutline = susceptibleZone.some((loop) => pointInPolygon(settlement.at, loop));
    assert.equal(insideOutline, inSusceptibleZone(settlement.at), `${settlement.id}: the outline and the score disagree`);
    assert.equal(insideOutline, exposedSettlements.includes(settlement.id));
  }
  assert.deepEqual(settlementMarks.filter((mark) => mark.exposed).map((mark) => mark.id), exposedSettlements);
});

// --- Additional Work ----------------------------------------------------------------------------

test("NDVI is computed cell by cell and has no value where it cannot be computed", () => {
  assert.equal(bandCells.length, 49);
  assert.deepEqual(ndvi(0.54, 0.05), { kind: "value", value: (0.54 - 0.05) / (0.54 + 0.05) });
  assert.deepEqual(ndvi(0.3, 0.3), { kind: "value", value: 0 });
  assert.deepEqual(ndvi(0.2, 0), { kind: "value", value: 1 });
  assert.deepEqual(ndvi(0, 0.2), { kind: "value", value: -1 });
  // Missing data in either band, and a zero denominator.
  assert.deepEqual(ndvi(null, 0.2), { kind: "missing" });
  assert.deepEqual(ndvi(0.2, null), { kind: "missing" });
  assert.deepEqual(ndvi(Number.NaN, 0.2), { kind: "missing" });
  assert.deepEqual(ndvi(0, 0), { kind: "undefined" });

  assert.deepEqual(indexCellsOfKind("missing"), [MISSING_CELL]);
  assert.deepEqual(indexCellsOfKind("undefined"), [ZERO_CELL]);
  assert.equal(indexCellsOfKind("value").length, 47);
  for (const cell of indexCells) if (cell.index.kind === "value") assert.ok(cell.index.value >= -1 && cell.index.value <= 1);

  // The followed cell is a vegetated one with an ordinary result.
  assert.deepEqual({ column: followedCell.column, row: followedCell.row }, FOLLOWED);
  near(followedIndex, 0.8305, 0.0001);
  const followed = indexCells.find((cell) => cell.column === FOLLOWED.column && cell.row === FOLLOWED.row);
  assert.deepEqual(followed?.index, { kind: "value", value: followedIndex });
});

test("the three NDVI grids are the same size and stand apart", () => {
  const { left, top } = NDVI_GRID;
  assert.equal(GRID_SPAN, 208);
  assert.ok(left[0] >= 16);
  assert.ok(left[1] - (left[0] + GRID_SPAN) >= 20);
  assert.ok(left[2] - (left[1] + GRID_SPAN) >= 20);
  assert.ok(left[2] + GRID_SPAN <= 704);
  assert.ok(top + GRID_SPAN <= sceneSizes["landsat-ndvi"][1] - 16);
  near(Number(ndviModel(stops[3])["index-reveal"].width), GRID_SPAN);
  assert.equal(ndviModel(stops[1])["index-reveal"].width, 0);
});

test("a raster cell is selected when its centre lies inside the polygon", () => {
  assert.equal(rasterCells.length, MASK_GRID.columns * MASK_GRID.rows);
  assert.deepEqual(maskCounts, { changed: 36, unchanged: 60 });
  assert.ok(isSimplePolygon(maskPolygon));
  let touchedOnly = 0;
  for (const cell of rasterCells) {
    assert.equal(cell.selected, isSelected(cell.centre));
    assert.equal(cell.selected, pointInPolygon(cell.centre, maskPolygon));
    const touched = polygonsIntersect(cellSquare(cell), maskPolygon);
    if (cell.selected) assert.ok(touched);
    else if (touched) touchedOnly += 1;
    // No centre lies so close to the polygon's edge that the rule would be a coin toss.
    assert.ok(distanceToLine(cell.centre, [...maskPolygon, maskPolygon[0]]) > 6);
  }
  // The rule is the centre, not any overlap: cells the polygon only clips stay out.
  assert.equal(touchedOnly, 19);
});

test("the change applies inside the polygon only", () => {
  assert.equal(CHANGE_PERCENT, 50);
  near(applyChange(0.4), 0.6);
  assert.equal(applyChange(0.8), 1, "a fraction cannot exceed 1");
  assert.equal(applyChange(0), 0);
  for (const cell of rasterCells) {
    assert.ok(cell.value >= 0 && cell.value <= 1);
    if (cell.selected) {
      near(cell.changed, Math.min(1, cell.value * 1.5));
      assert.ok(cell.changed > cell.value);
    } else {
      assert.equal(cell.changed, cell.value, "a cell outside the polygon changed");
    }
  }
});

test("the page reflows from three columns to two to one, and its cards keep their order", () => {
  const [desktop, twoColumns, phone] = layouts;
  // Row, two columns, stack.
  assert.ok(desktop.cards[0].x < desktop.cards[1].x && desktop.cards[1].x < desktop.cards[2].x);
  assert.ok(desktop.cards.every((card) => card.y === desktop.cards[0].y));
  assert.equal(twoColumns.cards[0].y, twoColumns.cards[1].y);
  assert.ok(twoColumns.cards[0].x < twoColumns.cards[1].x);
  assert.equal(twoColumns.cards[2].x, twoColumns.cards[0].x);
  assert.ok(twoColumns.cards[2].y > twoColumns.cards[0].y);
  assert.ok(phone.cards.every((card) => card.x === phone.cards[0].x));
  assert.ok(phone.cards[0].y < phone.cards[1].y && phone.cards[1].y < phone.cards[2].y);
  assert.ok(desktop.frame.width > twoColumns.frame.width && twoColumns.frame.width > phone.frame.width);

  for (const layout of layouts) {
    const left = Math.min(...layout.cards.map((card) => card.x)) - layout.frame.x;
    const right = layout.frame.x + layout.frame.width - Math.max(...layout.cards.map((card) => card.x + card.width));
    near(left, PADDING, 1e-9);
    near(right, PADDING, 1e-9);
    assert.ok(layout.frame.x >= 0 && layout.frame.x + layout.frame.width <= REFLOW_STAGE.width);
    assert.ok(layout.frame.y + layout.frame.height <= REFLOW_STAGE.height);
    near(layout.frame.x + layout.frame.width / 2, REFLOW_STAGE.width / 2, 1e-9);
  }
  assert.deepEqual(layoutAt(0), layouts[0]);
  assert.deepEqual(layoutAt(1), layouts[1]);
  assert.deepEqual(layoutAt(2), layouts[2]);
});

test("no card passes over another or leaves the window while the page reflows", () => {
  for (let step = 0; step <= 400; step += 1) {
    const { frame, cards, title } = layoutAt(step / 200);
    cards.forEach((card, index) => {
      assert.ok(card.x >= frame.x + PADDING - 0.01 && card.x + card.width <= frame.x + frame.width - PADDING + 0.01, `card ${index} leaves the window at ${step / 200}`);
      assert.ok(card.y + card.height <= frame.y + frame.height - 10 && card.y >= title.y + 60);
      cards.slice(index + 1).forEach((other) => assert.ok(!overlap(card, other), `cards overlap at ${step / 200}`));
    });
  }
  // The frame the model paints is the layout at each stop.
  assert.equal(paintedCard(stops[0], 2)["--y"], layouts[0].cards[2].y);
  assert.equal(paintedCard(stops[1], 2)["--y"], layouts[0].cards[2].y, "identifying the cards moves nothing");
  assert.equal(paintedCard(stops[2], 2)["--y"], layouts[1].cards[2].y);
  assert.equal(paintedCard(stops[3], 1)["--y"], layouts[2].cards[1].y);
});

test("four distinct examples end in two groups of two", () => {
  assert.equal(examples.length, 4);
  assert.equal(new Set(examples.map((example) => example.kind)).size, 4);
  assert.equal(new Set(examples.map((example) => example.id)).size, 4);
  assert.deepEqual(new Set(examples.map((example) => example.order)), new Set([0, 1, 2, 3]));
  assert.deepEqual(kindsInGroup("car"), new Set(["hatchback", "saloon"]));
  assert.deepEqual(kindsInGroup("not-car"), new Set(["bicycle", "tree"]));

  examples.forEach((example, index) => {
    const start = tileAt(index, stops[0]);
    assert.deepEqual([start.x, start.y, start.scale], [...example.start, 1]);
    const end = tileAt(index, stops[3]);
    const [x, y] = targetOf(index);
    assert.deepEqual([end.x, end.y, end.scale], [x, y, 1]);
    // A tile comes to rest inside its own group's box, and outside the other one.
    for (const [name, box] of Object.entries(groupBoxes)) {
      const inside = x - TILE.width / 2 >= box.x + 8 && x + TILE.width / 2 <= box.x + box.width - 8
        && y - TILE.height / 2 >= box.y + 8 && y + TILE.height / 2 <= box.y + box.height - 8;
      assert.equal(inside, name === example.group, `${example.kind} and the ${name} group`);
    }
    // In the line, every tile is on the classifier's axis.
    assert.equal(tileAt(index, stops[1]).y, AXIS);
    assert.ok([0, 1].includes(rankInGroup(index)));
  });
  // The groups are placed alike above and below the classifier.
  near(AXIS - (groupBoxes.car.y + groupBoxes.car.height / 2), groupBoxes["not-car"].y + groupBoxes["not-car"].height / 2 - AXIS);
  assert.equal(AXIS, CLASSIFIER.y + CLASSIFIER.height / 2);
});

test("the examples line up and the first one stands in the classifier's entrance", () => {
  // The tiles in the line, the first to enter first.
  const line: Box[] = [0, 1, 2, 3].map((order) => tileBox(examples.findIndex((example) => example.order === order), stops[1]));
  // The first tile is centred on the classifier's left edge, so half of it is already behind the box.
  near(line[0].x + line[0].width / 2, CLASSIFIER.x);
  // The others wait outside it, evenly spaced and clear of one another.
  for (const tile of line.slice(1)) assert.ok(tile.x + tile.width <= CLASSIFIER.x - 4, "a waiting tile reaches into the classifier");
  const spaces = line.slice(1).map((tile, index) => line[index].x - (tile.x + tile.width));
  for (const space of spaces) near(space, spaces[0], 0.01);
  assert.ok(spaces[0] >= 8, `tiles in the line are ${spaces[0].toFixed(1)} units apart`);

  // At every other stop all four tiles are in full view.
  for (const stop of [stops[0], stops[2], stops[3]]) {
    examples.forEach((example, index) => assert.ok(!overlap(tileBox(index, stop), CLASSIFIER), `${example.kind} is behind the classifier at stop ${stop}`));
  }
  // A tile that passes behind the classifier never shows above or below it.
  for (let step = 0; step <= 600; step += 1) {
    examples.forEach((_, index) => {
      const tile = tileBox(index, step / 600);
      const centre = tile.x + tile.width / 2;
      if (centre <= CLASSIFIER.x || centre >= CLASSIFIER.x + CLASSIFIER.width) return;
      assert.ok(tile.y >= CLASSIFIER.y + 2 && tile.y + tile.height <= CLASSIFIER.y + CLASSIFIER.height - 2, `a tile sticks out of the classifier at ${step / 600}`);
    });
  }
});

test("every example comes onto the line in its own column and rides it towards the classifier", () => {
  examples.forEach((example, index) => {
    let last = tileAt(index, stops[0]);
    for (let step = 1; step <= 600; step += 1) {
      const tile = tileAt(index, (step / 600) * stops[1]);
      // Off the line a tile stays in its column; on the line it only moves forward.
      assert.ok(tile.y === AXIS || tile.x === example.start[0], `${example.kind} leaves its column before it is on the line`);
      assert.ok(tile.x >= last.x, `${example.kind} moves away from the classifier`);
      assert.ok(Math.abs(tile.y - AXIS) <= Math.abs(last.y - AXIS), `${example.kind} moves away from the line`);
      // It is no larger on the line than a tile on its way.
      if (tile.y === AXIS) assert.equal(tile.scale, MOVING);
      last = tile;
    }
    // A tile on the line passes between the tiles that have not moved yet.
    const room = Math.abs(example.start[1] - AXIS) - TILE.height / 2 - (TILE.height * MOVING) / 2;
    assert.ok(room >= 4, `${room.toFixed(1)} units between the line and the row of the ${example.kind}`);
  });
});

test("a tile goes into the classifier and comes out of it level", () => {
  const edges = [CLASSIFIER.x, CLASSIFIER.x + CLASSIFIER.width];
  examples.forEach((example, index) => {
    let last = tileBox(index, stops[0]);
    for (let step = 1; step <= 3000; step += 1) {
      const tile = tileBox(index, step / 3000);
      for (const edge of edges) {
        // While a tile is cut by an edge of the box it neither rises nor drops nor changes size.
        if (cutBy(last, edge) && cutBy(tile, edge)) {
          assert.equal(tile.y, last.y, `${example.kind} changes level in the classifier's edge at ${step / 3000}`);
          assert.equal(tile.height, last.height);
        }
      }
      last = tile;
    }
  });
});

test("the classifier's name stays clear of every tile that stops beside it", () => {
  // The name is set in 11 px capitals that take 7.4 px each with their spacing. It is
  // shown down to a 480 px stage, where a pixel is 1.5 units: 11.1 units a character,
  // and two more characters for the number in front of it.
  const characters = Math.max(...Object.values(classifierCopy).map((copy) => copy.labels.classifier.length)) + 2;
  const reach = (characters * 11.1) / 2;
  const name: Box = { x: CLASSIFIER.x + CLASSIFIER.width / 2 - reach, y: CLASSIFIER.y - 28, width: 2 * reach, height: 20 };
  for (const stop of stops) {
    examples.forEach((example, index) => {
      const tile = tileBox(index, stop);
      const apart = Math.max(tile.x - (name.x + name.width), name.x - (tile.x + tile.width), tile.y - (name.y + name.height), name.y - (tile.y + tile.height));
      assert.ok(apart >= 6, `${example.kind} stands ${apart.toFixed(1)} units from the classifier's name at stop ${stop}`);
    });
  }
});

test("no two example tiles ever share a place", () => {
  const [width, height] = sceneSizes["classifier-sort"];
  for (let step = 0; step <= 1500; step += 1) {
    const progress = step / 1500;
    const boxes = examples.map((_, index) => tileBox(index, progress));
    boxes.forEach((tile, index) => {
      assert.ok(tile.x >= 4 && tile.x + tile.width <= width - 4 && tile.y >= 4 && tile.y + tile.height <= height - 4, `tile ${index} leaves the stage at ${progress}`);
      boxes.slice(index + 1).forEach((other) => assert.ok(!overlap(tile, other), `tiles overlap at ${progress.toFixed(3)}`));
    });
  }
  // The frame carries the same positions the tiles are computed at.
  const frame = classifierModel(0.5);
  examples.forEach((example, index) => {
    const tile = tileAt(index, 0.5);
    assert.equal(frame[example.id].transform, `translate(${tile.x} ${tile.y}) scale(${tile.scale})`);
  });
});
