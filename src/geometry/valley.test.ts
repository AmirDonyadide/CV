import assert from "node:assert/strict";
import { test } from "node:test";
import { supportedLocales } from "../i18n/routing.ts";
import { CLIMB, SPREAD, STEP_STOPS, classShown, groundAt, isHidden, isMap, stepAt, stepShare, viewAt } from "../sections/WhatIBuild/valley.camera.ts";
import {
  BLOCK_BASE, CELL, COLUMNS, FOLLOWED_CELL, GROUND, RIVER_HALF_WIDTH, ROWS, bridge, cellAt, cellBeside, cellCentre, classAt, contourRows, cornerHeight,
  crossing, houses, riverAt, roadAt, type Cell,
} from "../sections/WhatIBuild/valley.geometry.ts";
import { fillCellText, whatIBuildCopy } from "../sections/WhatIBuild/whatIBuild.copy.ts";

// The valley of "What I Build": one invented piece of ground, its cells and its classes, and the camera that turns it into a map.

const near = (actual: number, expected: number, tolerance = 1e-6) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} != ${expected}`);
const everyCell = Array.from({ length: ROWS * COLUMNS }, (_, index): Cell => ({ column: index % COLUMNS, row: Math.floor(index / COLUMNS) }));
const steepness = ({ column, row }: Cell) => Math.hypot(cornerHeight(column + 1, row) - cornerHeight(column, row), cornerHeight(column, row + 1) - cornerHeight(column, row));
const sizes = [[860, 576], [780, 500], [358, 243], [288, 208], [812, 208]] as const;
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
    const steep = everyCell.filter((cell) => classAt(cell) === wanted).map(steepness);
    assert.ok(steep.length > everyCell.length * 0.08, `class ${wanted} covers ${steep.length} cells`);
    return steep.reduce((sum, value) => sum + value, 0) / steep.length;
  });
  for (let index = 1; index < mean.length; index += 1) assert.ok(mean[index] > mean[index - 1]);
  assert.equal(classAt(FOLLOWED_CELL), 4);
  // The river runs through low ground: its class is the lowest almost everywhere, so its blue is not lost in the layer.
  const wet = everyCell.filter((cell) => Math.abs(cellCentre(cell)[0] - riverAt(cellCentre(cell)[1])) < RIVER_HALF_WIDTH);
  assert.ok(wet.filter((cell) => classAt(cell) <= 2).length >= wet.length * 0.95);
});

test("the road crosses the river on the bridge, and the houses stand on dry ground beside it", () => {
  near(crossing.x, riverAt(crossing.y), 1e-4);
  near(crossing.y, roadAt(crossing.x), 1e-4);
  assert.ok(bridge[0] < crossing.x - RIVER_HALF_WIDTH && bridge[bridge.length - 3] > crossing.x + RIVER_HALF_WIDTH);
  for (const { base, roof } of houses) {
    for (let index = 0; index < base.length; index += 3) {
      const [x, y, z] = base.subarray(index, index + 3);
      assert.ok(Math.abs(x - riverAt(y)) > RIVER_HALF_WIDTH + 0.02, `a house at ${x}, ${y} stands in the water`);
      assert.ok(Math.abs(y - roadAt(x)) > 0.02, `a house at ${x}, ${y} stands on the road`);
      assert.ok(roof[index + 2] > z && roof[index + 2] === roof[2], "a roof is level and above the ground");
    }
  }
});

test("contour lines are kept with the row of cells they lie in", () => {
  assert.equal(contourRows.length, ROWS);
  contourRows.forEach(({ light, heavy }, row) => {
    for (const lines of [light, heavy]) {
      assert.equal(lines.length % 5, 0);
      for (let index = 0; index < lines.length; index += 5) {
        const middle = ((lines[index + 1] + lines[index + 3]) / 2 + GROUND.halfDepth) / CELL;
        assert.ok(middle >= row - 1e-4 && middle <= row + 1 + 1e-4);
      }
    }
  });
});

test("the whole valley stays in the picture, at every moment and in every size", () => {
  for (const [width, height] of sizes) {
    for (const progress of moments) {
      const view = viewAt(progress, width, height);
      for (const [column, row] of [[0, 0], [COLUMNS, 0], [0, ROWS], [COLUMNS, ROWS], [8, 9], [COLUMNS / 2, 0]]) {
        const [x, y, z] = [column * CELL - GROUND.halfWidth, row * CELL - GROUND.halfDepth, cornerHeight(column, row)];
        for (const [left, top] of [[view.x(x, y), view.y(x, y, z)], [view.x(x, y), view.y(x, y, BLOCK_BASE)]]) {
          assert.ok(left >= -1 && left <= width + 1 && top >= -1 && top <= height + 1, `${width}x${height} at ${progress}: ${left}, ${top}`);
        }
      }
    }
  }
});

test("the camera ends straight above the ground, and a point of the map is a point of the ground", () => {
  for (const [width, height] of sizes) {
    const view = viewAt(CLIMB.to, width, height);
    assert.equal(view.rise, 0);
    for (const cell of [FOLLOWED_CELL, { column: 0, row: 0 }, { column: COLUMNS - 1, row: ROWS - 1 }]) {
      const [x, y, z] = cellCentre(cell);
      const place = groundAt(view, width, view.x(x, y), view.y(x, y, z));
      assert.deepEqual(cellAt(place.x, place.y), cell);
    }
    // North is up and a cell is a square.
    near(view.x(CELL, 0) - view.x(0, 0), view.y(0, CELL, 0) - view.y(0, 0, 0));
    assert.ok(view.x(0, -1) === view.x(0, 1));
  }
});

test("a cell behind a hill is known to be hidden, the followed cell never is, and the map hides none", () => {
  for (const progress of moments) assert.equal(isHidden(viewAt(progress, 860, 576), FOLLOWED_CELL), false);
  const relief = viewAt(0, 860, 576);
  // On the far side of the higher hill.
  assert.equal(isHidden(relief, { column: 7, row: 4 }), true);
  const hidden = everyCell.filter((cell) => isHidden(relief, cell)).length;
  assert.ok(hidden > everyCell.length * 0.05 && hidden < everyCell.length * 0.2, `${hidden} cells are hidden`);
  assert.ok(everyCell.every((cell) => !isHidden(viewAt(1, 860, 576), cell)));
});

test("the classes spread from the followed cell and cover the ground before the camera moves", () => {
  assert.equal(classShown(0, 0), 0);
  assert.equal(classShown(SPREAD.from, 0), 0);
  for (const progress of moments) assert.ok(classShown(progress, 0) >= classShown(progress, 0.5) && classShown(progress, 0.5) >= classShown(progress, 1));
  assert.equal(classShown(SPREAD.to, 1), 1);
  assert.ok(SPREAD.to < CLIMB.from && CLIMB.to < 1);
  assert.equal(viewAt(SPREAD.to, 860, 576).flat, 0);
});

test("each step shows what it names, and its line is full when the next one begins", () => {
  assert.deepEqual(STEP_STOPS.map(stepAt), [0, 1, 2]);
  assert.deepEqual(STEP_STOPS.map(isMap), [false, false, true]);
  assert.equal(viewAt(STEP_STOPS[1], 860, 576).flat, 0);
  assert.equal(classShown(STEP_STOPS[1], 1), 1);
  let last = 0;
  for (const progress of moments) {
    const step = stepAt(progress);
    assert.ok(step >= last);
    last = step;
    for (const before of [0, 1, 2] as const) if (before < step) assert.equal(stepShare(progress, before), 1);
    for (const after of [0, 1, 2] as const) if (after > step) assert.equal(stepShare(progress, after), 0);
  }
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
