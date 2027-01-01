import assert from "node:assert/strict";
import { test } from "node:test";
import { supportedLocales } from "../i18n/routing.ts";
import {
  ALIGN, MARGIN, SPREAD, STEP_STOPS, ZOOM, classShown, groundAt, heldFor, isMap, layerOffset, middleOf, scaleBar, stepAt, stepShare, storyAt, viewAt,
} from "../sections/WhatIBuild/valley.camera.ts";
import {
  CELL, COLUMNS, FOLLOWED_CELL, GROUND, RIVER_HALF_WIDTH, ROWS, bridge, cellAt, cellBeside, cellCentre, classAt, contours, crossing, heightAt, houses,
  riverAt, roadAt, slopeOf, type Cell,
} from "../sections/WhatIBuild/valley.geometry.ts";
import { markBox, placeLabel, placeScale, type Box } from "../sections/WhatIBuild/valley.labels.ts";
import { PALETTES } from "../sections/WhatIBuild/valley.paint.ts";
import { fillCellText, whatIBuildCopy } from "../sections/WhatIBuild/whatIBuild.copy.ts";

// The map of "What I Build": one invented piece of ground, its cells and its classes, and the view that draws back from one cell to all of them.

const near = (actual: number, expected: number, tolerance = 1e-6) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} != ${expected}`);
const everyCell = Array.from({ length: ROWS * COLUMNS }, (_, index): Cell => ({ column: index % COLUMNS, row: Math.floor(index / COLUMNS) }));
const sizes = [[860, 576], [780, 522], [358, 241], [288, 193], [812, 208], [1090, 729]] as const;
/** Cells in the middle of the ground, at its corners and at its edges: each of them can be the marked one. */
const marks: readonly Cell[] = [FOLLOWED_CELL, { column: 0, row: 0 }, { column: COLUMNS - 1, row: ROWS - 1 }, { column: 0, row: 20 }, { column: 30, row: ROWS - 1 }];
const luminance = (colour: readonly number[]) => colour.map((part) => ((part / 255 + 0.055) / 1.055) ** 2.4).reduce((sum, part, index) => sum + part * [0.2126, 0.7152, 0.0722][index], 0);
const overlap = (a: Box, b: Box) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
const moments = Array.from({ length: 51 }, (_, index) => index / 50);

test("the ground is divided into square cells, and every point of it lies in one", () => {
  near(CELL * ROWS, 2 * GROUND.halfDepth);
  for (const cell of everyCell) {
    const [x, y] = cellCentre(cell);
    assert.deepEqual(cellAt(x, y), cell);
  }
  assert.equal(cellAt(GROUND.halfWidth + 0.01, 0), null);
  assert.equal(cellAt(0, -GROUND.halfDepth - 0.01), null);
  assert.deepEqual(cellBeside({ column: 0, row: ROWS - 1 }, -1, 5), { column: 0, row: ROWS - 1 });
});

test("the classes follow steep ground, and the followed cell is in the highest", () => {
  const mean = [1, 2, 3, 4].map((wanted) => {
    const steep = everyCell.filter((cell) => classAt(cell) === wanted).map(slopeOf);
    assert.ok(steep.length > everyCell.length * 0.08, `class ${wanted} covers ${steep.length} cells`);
    return steep.reduce((sum, value) => sum + value, 0) / steep.length;
  });
  for (let index = 1; index < mean.length; index += 1) assert.ok(mean[index] > mean[index - 1]);
  assert.equal(classAt(FOLLOWED_CELL), 4);
  // The river runs through low ground: its class is the lowest almost everywhere, so its blue is not lost in the layer.
  const wet = everyCell.filter((cell) => Math.abs(cellCentre(cell)[0] - riverAt(cellCentre(cell)[1])) < RIVER_HALF_WIDTH);
  assert.ok(wet.filter((cell) => classAt(cell) <= 2).length >= wet.length * 0.95);
});

test("the road crosses the river on the bridge, and the buildings stand on dry ground beside it", () => {
  near(crossing.x, riverAt(crossing.y), 1e-4);
  near(crossing.y, roadAt(crossing.x), 1e-4);
  assert.ok(bridge[0][0] < crossing.x - RIVER_HALF_WIDTH && bridge[bridge.length - 1][0] > crossing.x + RIVER_HALF_WIDTH);
  for (const [x, y] of houses.flat()) {
    assert.ok(Math.abs(x - riverAt(y)) > RIVER_HALF_WIDTH + 0.02, `a building at ${x}, ${y} stands in the water`);
    assert.ok(Math.abs(y - roadAt(x)) > 0.02, `a building at ${x}, ${y} stands on the road`);
  }
});

test("a contour line keeps its height all the way", () => {
  assert.ok(contours.heavy.length > 5 && contours.fine.length > contours.heavy.length);
  for (const line of [...contours.fine, ...contours.heavy]) {
    const heights = line.map(([x, y]) => heightAt(x, y));
    assert.ok(Math.max(...heights) - Math.min(...heights) < 0.012, `${Math.max(...heights) - Math.min(...heights)}`);
  }
});

test("the first view is a close one, filled with ground to its edges, and the last one holds the whole map", () => {
  for (const [width, height] of sizes) for (const cell of marks) {
    const [first, last] = [viewAt(0, width, height, cell), viewAt(1, width, height, cell)];
    assert.ok(first.scale > 1.8 * last.scale, `${width}x${height}: a clear change of scale`);
    assert.deepEqual(first.frame, { left: MARGIN.left, top: MARGIN.top, right: width - MARGIN.right, bottom: height - MARGIN.bottom });
    for (const [x, y] of [[-GROUND.halfWidth, -GROUND.halfDepth], [GROUND.halfWidth, GROUND.halfDepth]]) {
      assert.ok(last.x(x) >= MARGIN.left - 0.01 && last.x(x) <= width - MARGIN.right + 0.01 && last.y(y) >= MARGIN.top - 0.01 && last.y(y) <= height - MARGIN.bottom + 0.01);
    }
  }
});

test("on the way out the marked cell stays in the picture, no ground ends inside it before the map does, and the scale only falls", () => {
  for (const [width, height] of sizes) for (const cell of marks) {
    const [x, y] = cellCentre(cell);
    const end = viewAt(1, width, height, cell);
    let before = Infinity;
    for (const progress of moments) {
      const view = viewAt(progress, width, height, cell);
      const half = (CELL * view.scale) / 2;
      assert.ok(view.x(x) - half >= MARGIN.left - 0.01 && view.x(x) + half <= width - MARGIN.right + 0.01, `${width}x${height} at ${progress}`);
      assert.ok(view.y(y) - half >= MARGIN.top - 0.01 && view.y(y) + half <= height - MARGIN.bottom + 0.01, `${width}x${height} at ${progress}`);
      assert.ok(view.frame.left <= end.frame.left + 0.01 && view.frame.right >= end.frame.right - 0.01 && view.frame.top <= end.frame.top + 0.01 && view.frame.bottom >= end.frame.bottom - 0.01);
      assert.ok(view.scale <= before + 1e-9);
      before = view.scale;
    }
  }
});

test("a point of the picture is a point of the ground at every moment, with north up and square cells", () => {
  for (const [width, height] of sizes) for (const progress of moments) {
    const view = viewAt(progress, width, height, FOLLOWED_CELL);
    for (const cell of [...marks, { column: 40, row: 3 }]) {
      const [x, y] = cellCentre(cell);
      const place = groundAt(view, view.x(x), view.y(y));
      near(place.x, x);
      near(place.y, y);
      assert.deepEqual(cellAt(place.x, place.y), cell);
    }
    near(view.x(CELL) - view.x(0), view.y(CELL) - view.y(0));
    assert.ok(view.y(1) > view.y(0));
  }
});

test("the layers lie beside their place at first and on each other from the first step on", () => {
  assert.equal(layerOffset(0), 1);
  for (const progress of moments) if (progress >= ALIGN.to) assert.equal(layerOffset(progress), 0);
  assert.ok(ALIGN.to <= STEP_STOPS[0] && STEP_STOPS[0] < SPREAD.from);
});

test("the classes spread from the marked cell and cover the ground before the view draws back", () => {
  assert.equal(classShown(SPREAD.from, 0), 0);
  for (const progress of moments) assert.ok(classShown(progress, 0) >= classShown(progress, 5) && classShown(progress, 5) >= classShown(progress, 50));
  assert.equal(classShown(SPREAD.to, Math.hypot(COLUMNS, ROWS)), 1);
  assert.ok(SPREAD.to < ZOOM.from && ZOOM.to < 1);
  assert.equal(viewAt(ZOOM.from, 860, 576, FOLLOWED_CELL).out, 0);
  // Close up there are cells of every class around the marked one.
  const seen = new Set(everyCell.filter(({ column, row }) => Math.abs(column - FOLLOWED_CELL.column) <= 5 && Math.abs(row - FOLLOWED_CELL.row) <= 3).map(classAt));
  assert.equal(seen.size, 4);
});

test("the scale bar measures whole cells, and more of them the further the view draws back", () => {
  for (const [width, height] of sizes) {
    const bars = moments.map((progress) => ({ view: viewAt(progress, width, height, FOLLOWED_CELL) })).map(({ view }) => ({ ...scaleBar(view), scale: view.scale }));
    for (const { cells, width: long, scale } of bars) near(long, cells * CELL * scale);
    assert.ok(bars.every(({ cells }, index) => index === 0 || cells >= bars[index - 1].cells));
    assert.ok(bars[0].cells < bars[bars.length - 1].cells);
  }
});

test("neither the label nor the scale bar ever covers the marked cell, and the label keeps its side", () => {
  let [moved, hidden] = [0, 0];
  for (const [width, height] of sizes) for (const cell of everyCell) {
    const whole = viewAt(1, width, height, cell);
    const sides = new Set<boolean>();
    for (const progress of [0, 0.56, 0.6, 0.64, 0.68, 0.72, 0.76, 0.8, 1]) {
      const view = viewAt(progress, width, height, cell);
      const mark = middleOf(view, cell);
      const [box, label] = [markBox(view, mark), placeLabel(view, mark, whole, middleOf(whole, cell), { width: Math.min(232, width - 40), height: 42 })];
      sides.add(label.below);
      const where = `${width}x${height}, column ${cell.column + 1}, row ${cell.row + 1}, at ${progress}`;
      assert.ok(!overlap(label.box, box), `the label lies on the cell: ${where}`);
      assert.ok(label.box.left >= view.frame.left && label.box.right <= view.frame.right && label.box.top >= 0 && label.box.bottom <= view.frame.bottom + 0.5, `the label leaves the map: ${where}`);
      const { width: long } = scaleBar(view);
      const bar = placeScale(view, { width: long + 14, height: 34 }, [box, label.box]);
      if (bar === null) hidden += 1;
      else {
        assert.ok(!overlap(bar, box) && !overlap(bar, label.box), `the scale bar covers something: ${where}`);
        if (bar.left < width / 2 - long || bar.top < height / 2) moved += 1;
      }
    }
    assert.equal(sides.size, 1, `the label changes sides: ${width}x${height}, column ${cell.column + 1}, row ${cell.row + 1}`);
  }
  // It gives way to another corner where it has to, and only in the lowest pictures to nothing.
  assert.ok(moved > 0 && hidden < everyCell.length * sizes.length * 9 * 0.01, `${moved} moved, ${hidden} hidden`);
  for (const [width, height] of sizes.slice(0, 3)) {
    const whole = viewAt(1, width, height, FOLLOWED_CELL);
    assert.equal(placeLabel(whole, middleOf(whole, FOLLOWED_CELL), whole, middleOf(whole, FOLLOWED_CELL), { width: 232, height: 42 }).below, false, `${width}: over the cell the story follows`);
  }
});

test("the four classes keep their order in light and dark, also without colour", () => {
  for (const [theme, direction] of [["dark", 1], ["light", -1]] as const) {
    const steps = PALETTES[theme].classes.map(luminance);
    for (let index = 1; index < steps.length; index += 1) {
      const [low, high] = [Math.min(steps[index - 1], steps[index]), Math.max(steps[index - 1], steps[index])];
      assert.ok((steps[index] - steps[index - 1]) * direction > 0, `${theme}: class ${index + 1} is out of order`);
      assert.ok((high + 0.05) / (low + 0.05) > 1.25, `${theme}: classes ${index} and ${index + 1} are ${((high + 0.05) / (low + 0.05)).toFixed(2)} apart`);
    }
  }
});

test("each step shows what it names, and its line is full when the next one begins", () => {
  assert.deepEqual(STEP_STOPS.map(stepAt), [0, 1, 2]);
  assert.deepEqual(STEP_STOPS.map(isMap), [false, false, true]);
  assert.equal(layerOffset(STEP_STOPS[0]), 0);
  assert.equal(viewAt(STEP_STOPS[1], 860, 576, FOLLOWED_CELL).out, 0);
  assert.equal(classShown(STEP_STOPS[1], Math.hypot(COLUMNS, ROWS)), 1);
  let last = 0;
  for (const progress of moments) {
    const step = stepAt(progress);
    assert.ok(step >= last);
    last = step;
    for (const before of [0, 1, 2] as const) if (before < step) assert.equal(stepShare(progress, before), 1);
    for (const after of [0, 1, 2] as const) if (after > step) assert.equal(stepShare(progress, after), 0);
  }
});

test("the layers align while the map comes up to its place, and the hold tells the rest", () => {
  assert.equal(storyAt(0, 0), 0);
  // Where a link to the section arrives: the first step is shown and nothing of the second.
  const arrived = storyAt(1, 0);
  assert.equal(layerOffset(arrived), 0);
  assert.equal(classShown(arrived, 0), 0);
  let last = -1;
  for (const [risen, held] of [...moments.map((share) => [share, 0]), ...moments.map((share) => [1, share])]) {
    const now = storyAt(risen, held);
    assert.ok(now >= last, "it only goes on");
    last = now;
  }
  assert.equal(storyAt(1, 1), 1);
  // The finished map is held for a while, and each step is found again where it is shown.
  assert.ok(heldFor(ZOOM.to) < 0.82);
  for (const stop of STEP_STOPS) near(storyAt(1, heldFor(stop)), stop);
});

test("the section says what is invented and what the team did, and claims no probability, hazard or risk", () => {
  const claims = { en: /probab|hazard|\brisk/i, de: /wahrscheinlich|gefährdung|gefahr|risik/i, it: /probabil|pericol|rischi/i };
  const team = { en: /\bteam\b/, de: /\bTeams?\b/, it: /\bteam\b/ };
  const invented = { en: /invented/i, de: /erfunden/i, it: /inventat/i };
  const ten = { en: /\bten\b/, de: /\bzehn\b/, it: /\bdieci\b/ };
  for (const locale of supportedLocales) {
    const { map, stages, ...text } = whatIBuildCopy[locale];
    const everything = JSON.stringify([map, stages, text]);
    assert.doesNotMatch(everything, claims[locale], locale);
    assert.match(text.supporting, team[locale]);
    assert.match(stages[0].detail, team[locale]);
    assert.match(stages[0].detail, ten[locale]);
    assert.match(stages[1].detail, /Random Forest/);
    assert.match(stages[2].detail, /OpenLayers/);
    assert.match(map.note, invented[locale]);
    assert.match(map.description, invented[locale]);
    const filled = fillCellText(map.position, { column: 16, row: 10, slope: 60, class: 4 });
    assert.ok(!/[{}]|undefined/.test(filled) && /16.*10.*4/.test(filled), filled);
    if (locale !== "en") for (const [key, value] of Object.entries(map)) assert.notEqual(value, whatIBuildCopy.en.map[key as keyof typeof map], `${locale} ${key}`);
  }
});
