import assert from "node:assert/strict";
import { test } from "node:test";
import { arrivedIn } from "../scenes/additional/classifier.model.ts";
import { maskModel, readCell } from "../scenes/additional/mask.model.ts";
import { indexCells, indexedAt } from "../scenes/additional/ndvi.model.ts";
import { cardGrid, layoutAt, layouts } from "../scenes/additional/reflow.model.ts";
import { compareWalk, dashboardModel, dashboardWords, inspectWalk, linkedWalk, selectionAt } from "../scenes/forecast/dashboard.model.ts";
import { CHART, dashboardView, linePathOf, scaleFor, yOfValue } from "../scenes/forecast/dashboard.view.ts";
import { differenceOf, makersOf, outputs, productTotal, products, sites, years, type Selection } from "../scenes/forecast/forecast.data.ts";
import { cellCount, higherCells, widestOffset } from "../scenes/landslide/layers.model.ts";
import { profileModelIn } from "../scenes/landslide/profile.model.ts";
import { mergedAreaChange, mergedFootprint, leftBuilding, rightBuilding } from "../scenes/nl2map/aggregate.model.ts";
import { removedAreaChange } from "../scenes/nl2map/remove.model.ts";
import { cornersAt, offsetAmounts, simplifiedAreaChange } from "../scenes/nl2map/simplify.model.ts";
import { SCENE_STOPS } from "../scenes/progress.ts";
import {
  candidateIds, candidates, cleanText, comparedFields, compareValues, decide, decision, extraSpaces, fields, levelOf, pieces, rankCandidates, ranking, record, tallyOf, verdictsOf,
} from "../scenes/safe/address.data.ts";
import { addressModel, columnShift, shapes, townBorder, townLabels } from "../scenes/safe/address.model.ts";
import { building, cellCount as gridCells, outcomeOf, point, pointCell, precisionCases, streetCells, undecided } from "../scenes/safe/precision.data.ts";
import { apartRows, forms, planRequests, requests, searchForms, sharedRequest, sourceRows } from "../scenes/safe/requests.data.ts";
import { jobPeriods, monthsOf } from "../sections/Experience/experience.geometry.ts";
import { DESTINATION, DETOUR, START } from "../sections/Hero/hero.valley.ts";
import { COLUMNS, FOLLOWED_CELL, ROWS, classAt, slopeOf } from "../sections/WhatIBuild/valley.geometry.ts";
import { pointInPolygon, polygonArea } from "./polygon.ts";

const forwards = Array.from({ length: 121 }, (_, index) => index / 120);
const near = (actual: number, expected: number, tolerance = 1e-6) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not ${expected}`);

// --- SAFE: one address, two towns ---------------------------------------------------------------

const supplied = [...record.address, record.postcode];

test("cleaning takes away the marked spaces and nothing else, and a postcode keeps its zeros", () => {
  assert.equal(cleanText("  Varnel   Lane 12 "), "Varnel Lane 12");
  assert.equal(cleanText("Unit 4"), "Unit 4", "a clean value is left alone");
  for (const line of supplied) {
    const parts = pieces(line);
    assert.equal(parts.map(({ text }) => text).join(""), line, "the pieces are the raw text");
    assert.equal(parts.filter(({ extra }) => !extra).map(({ text }) => text).join(""), cleanText(line), "without the marked ones they are the clean text");
  }
  assert.equal(extraSpaces, supplied.reduce((sum, line) => sum + line.length - cleanText(line).length, 0), "the number is that of the dots");
  assert.equal(extraSpaces, 7);
  assert.deepEqual(fields, { road: "Varnel Lane", number: "12", unit: "4", postcode: "00417", town: null });
  assert.deepEqual(comparedFields, ["road", "number", "unit", "postcode"], "a town that was not given cannot be compared");
});

test("a field agrees, conflicts or is missing, and a postcode without its zeros is another one", () => {
  assert.deepEqual([compareValues("12", "12"), compareValues("12", "14"), compareValues("12", null)], ["match", "conflict", "missing"]);
  assert.equal(compareValues("00417", "417"), "conflict");
  assert.deepEqual(candidates.map(tallyOf), [{ match: 2, conflict: 1, missing: 1 }, { match: 2, conflict: 0, missing: 2 }, { match: 3, conflict: 0, missing: 1 }]);
  for (const candidate of candidates) assert.equal(Object.values(tallyOf(candidate)).reduce((sum, count) => sum + count), comparedFields.length);
});

test("the postcode alone decides between two towns, and the unit stays unresolved", () => {
  const [rival, streetOnly, found] = candidates;
  assert.deepEqual([rival.values.road, rival.values.number], [found.values.road, found.values.number]);
  assert.notEqual(rival.values.town, found.values.town);
  assert.deepEqual(comparedFields.filter((id) => verdictsOf(rival)[id] === "conflict"), ["postcode"]);
  assert.deepEqual(candidates.map(levelOf), ["building", "street", "building"]);
  assert.deepEqual([decision.chosen, decision.unresolved], [found, ["unit"]]);
  assert.deepEqual(ranking, ["3", "2", "1"]);
  assert.deepEqual(rankCandidates([...candidates].reverse()).map(({ id }) => id), ranking, "the order does not depend on how the candidates come in");
  // Without the right building the street is all there is, and what contradicts the record is never chosen.
  assert.equal(decide([rival, streetOnly]).chosen, streetOnly);
  assert.equal(decide([rival]).chosen, null);
});

test("the drawing highlights what the data decide, each candidate in its own town", () => {
  const chosen = decision.chosen?.id ?? "";
  assert.deepEqual(columnShift, { 1: 2, 2: 0, 3: -2 });
  const border = Array.from(townBorder.matchAll(/(-?\d+) (-?\d+)/g), ([, x]) => Number(x));
  for (const { id, values: { town } } of candidates) {
    const label = townLabels.find(({ of }) => candidates[candidateIds.indexOf(of)].values.town === town);
    assert.ok(label && (label.at[0] < Math.min(...border)) === (shapes[id].badge[0] < Math.min(...border)), `candidate ${id} lies in the other town`);
  }
  const model = addressModel();
  for (const progress of forwards) {
    const frame = model(progress);
    // The columns have changed places before the building is named, and one caption is shown at a time.
    if (Number(frame.decision.opacity) === 1) assert.deepEqual(candidateIds.map((id) => frame[`candidate-${id}`]["--shift"]), candidateIds.map((id) => columnShift[id]));
    assert.ok(Number(frame.decision.opacity) + candidateIds.reduce((sum, id) => sum + Number(frame[`caption-${id}`].opacity), 0) <= 1);
  }
  const last = model(1);
  assert.deepEqual(candidateIds.filter((id) => last[`candidate-${id}`]["data-chosen"] === "yes"), [chosen]);
  assert.deepEqual([last.found.opacity, last.unresolved.opacity, last.town.opacity], [1, 1, 1]);
  assert.equal(last["field-unit"]["data-verdict"], "missing");
  assert.ok(shapes["3"].units, "the units that are left open are drawn");
  // Every candidate can be looked at by hand, and then stays, whatever the page does.
  for (const id of candidateIds) {
    assert.deepEqual(addressModel(id)(0), addressModel(id)(1));
    assert.deepEqual([addressModel(id)(1)[`caption-${id}`].opacity, addressModel(id)(1).decision.opacity], [1, 0]);
  }
});

test("records share a request only if text and postcode agree, and every record keeps its way back", () => {
  assert.deepEqual([sourceRows.length, forms.length, requests.length], [5, 7, 3]);
  assert.deepEqual(requests.map(({ rows }) => rows), [["A", "B", "C", "D"], ["A", "C"], ["E"]]);
  assert.deepEqual([sharedRequest.rows.length, apartRows], [4, ["E"]]);
  const [first, accented, last] = requests;
  assert.deepEqual([first.text, last.text, accented.text], ["varnel lane 12", "varnel lane 12", "varnél lane 12"]);
  assert.notEqual(first.postcode, last.postcode);
  assert.deepEqual(new Set(requests.flatMap((request) => request.forms)), new Set(forms.map(({ id }) => id)));
  assert.deepEqual(new Set(requests.flatMap((request) => request.rows)), new Set(sourceRows.map(({ id }) => id)));
  // Adding a record that says the same adds no request.
  const twin = { ...sourceRows[0], id: "F" };
  assert.equal(planRequests([...forms, ...searchForms(twin)]).length, requests.length);
  // The records are those of the first example: its address, in its two towns.
  const places = candidates.filter((candidate) => levelOf(candidate) === "building").map(({ values }) => `${values.road} ${values.number} ${values.postcode}`.toLowerCase());
  assert.deepEqual(new Set([first, last].map(({ text, postcode }) => `${text} ${postcode}`)), new Set(places));
});

test("no request, no answer and no decision are three outcomes, and a point is where its cell says", () => {
  assert.deepEqual(precisionCases.map(outcomeOf), ["point", "street", "withheld", "empty", "no-request"]);
  assert.equal(outcomeOf({ requests: 1, candidates: 1, level: "building", confirmations: 0 }), "withheld", "a building alone gives no point");
  assert.equal(outcomeOf({ requests: 1, candidates: 1, level: "street", confirmations: 2 }), "street", "a street never does");
  // The words say "three buildings": as many are drawn, and as many were returned.
  assert.deepEqual([undecided.length, precisionCases.find(({ id }) => id === "undecided")?.candidates], [3, 3]);
  assert.ok(pointInPolygon(point, building));
  assert.equal(pointCell, "D3");
  assert.deepEqual([streetCells.length, new Set(streetCells).size, gridCells], [9, 9, 48]);
});

// --- FORECAST-sites: one selection, every view --------------------------------------------------

const selection: Selection = { metric: "demand", product: "ammonia", site: "lindenwerk", year: 2035, compare: true, scope: "site" };
const wordsFor = (change: Partial<Selection>) => dashboardWords({ ...selection, ...change }, dashboardView({ ...selection, ...change }), "en");

test("a difference has no percentage where the first value is zero, and none at all where one is missing", () => {
  assert.deepEqual(differenceOf(2.4, 3), { absolute: 0.6, relative: 0.6 / 2.4 });
  assert.deepEqual(differenceOf(0, 45), { absolute: 45, relative: null });
  assert.deepEqual(differenceOf(0, 0), { absolute: 0, relative: null });
  assert.equal(differenceOf(970, null), null);
  assert.equal(differenceOf(null, 970), null);
  assert.deepEqual([wordsFor({}).change, wordsFor({}).support], ["+0.6 TWh", "+25% against A"]);
  assert.deepEqual([wordsFor({ metric: "cost" }).change, wordsFor({ metric: "cost" }).support], ["−31 €/t", "−5% against A"]);
  assert.deepEqual([wordsFor({ metric: "investment" }).change, wordsFor({ metric: "investment" }).support], ["+45 M€", "A is zero: no percentage"]);
});

test("a value that is missing is never a zero, a gap in the line and never the value from before", () => {
  const missing = wordsFor({ product: "methanol", site: "eschenwerk", year: 2030, compare: false });
  assert.equal(missing.value, "No value reported");
  assert.doesNotMatch(missing.sentence, /TWh|0\.\d/);
  const zero = wordsFor({ product: "methanol", site: "birkenwerk", year: 2030, compare: false });
  assert.deepEqual([zero.value, zero.support], ["0.0 TWh", "reported as zero"]);
  assert.equal(wordsFor({ product: "methanol", site: "lindenwerk", compare: false }).value, "Does not make this product");
  assert.equal(linePathOf([1, null, 2, 3, null], 4).match(/M/g)?.length, 2, "the line starts again after the gap");
  assert.equal(yOfValue(0, 4), CHART.bottom);
});

test("a total says how many plants it covers, and costs have none", () => {
  assert.deepEqual(productTotal(outputs, "demand", "methanol", 2030, "A"), { value: 0.6, reported: 2, makers: 3 });
  assert.equal(wordsFor({ product: "methanol", year: 2030, compare: false, scope: "product" }).support, "2 of 3 plants reported");
  assert.equal(wordsFor({ product: "methanol", year: 2035, compare: false, scope: "product" }).support, "all 3 plants reported");
  assert.equal(dashboardView({ ...selection, metric: "cost", scope: "product" }).valueA, null, "a cost per tonne does not add up");
  // The year that lacks a plant is read as it is and is no dip in the line.
  const total = dashboardView({ ...selection, product: "methanol", year: 2030, compare: false, scope: "product" });
  assert.deepEqual([total.valueA, total.a[1]], [0.6, null]);
  assert.ok(total.a.every((value, index) => index === 1 || value !== null));
});

test("name, unit and scale change together", () => {
  assert.equal(wordsFor({ metric: "cost" }).unit, "€/t");
  assert.equal(wordsFor({ metric: "investment" }).unit, "M€");
  for (const highest of [0, 0.4, 3.4, 46, 1012]) {
    const { max, step } = scaleFor(highest);
    assert.ok(max >= highest && max > 0);
    near(max / step, Math.round(max / step), 1e-9);
  }
});

test("every choice a visitor can make gives a complete picture in every language", () => {
  for (const metric of ["demand", "cost", "investment"] as const) for (const product of products) for (const { id: site } of sites) for (const year of years) for (const compare of [false, true]) {
    const chosen = { metric, product, site, year, compare, scope: "site" } as const;
    const view = dashboardView(chosen);
    assert.equal(view.absent === "not-made", !makersOf(product).includes(site));
    for (const locale of ["en", "de", "it"] as const) {
      const { sentence, value } = dashboardWords(chosen, view, locale);
      assert.doesNotMatch(sentence + value, /\{|undefined|NaN/);
    }
    assert.doesNotMatch(JSON.stringify(dashboardModel(linkedWalk, "en", chosen)(0.5)), /NaN|undefined|Infinity/);
  }
});

test("a walkthrough passes the same selections back as forth, and its year is always one of the series", () => {
  for (const walk of [linkedWalk, inspectWalk, compareWalk]) {
    const there = forwards.map((progress) => JSON.stringify(selectionAt(walk, progress)));
    assert.deepEqual([...forwards].reverse().map((progress) => JSON.stringify(selectionAt(walk, progress))), [...there].reverse());
    for (const progress of forwards) assert.ok(years.includes(selectionAt(walk, progress).year));
    assert.ok(new Set(SCENE_STOPS.map((stop) => JSON.stringify(selectionAt(walk, stop)))).size === 4, "every stop shows another selection");
  }
});

// --- The drawings that were there before --------------------------------------------------------

test("changes of area are worked out from the outlines", () => {
  near(mergedAreaChange, (polygonArea(mergedFootprint) / (polygonArea(leftBuilding) + polygonArea(rightBuilding)) - 1) * 100);
  assert.ok(removedAreaChange < 0 && removedAreaChange > -10);
  assert.ok(simplifiedAreaChange < 0 && simplifiedAreaChange > -4);
});

test("an outline loses its corners four at a time, as each offset reaches its wall", () => {
  const seen = [...new Set(forwards.map((apply) => cornersAt(offsetAmounts(apply))))];
  assert.deepEqual(seen, [30, 26, 22, 18, 14, 10, 6]);
});

test("counts are whole, and count only what is there", () => {
  assert.equal(indexedAt(0), 0);
  assert.equal(indexedAt(1), indexCells.filter(({ index }) => index.kind === "value").length);
  assert.deepEqual(["car", "not-car"].map((group) => arrivedIn(group as "car", 2 / 3)), [0, 0]);
  assert.deepEqual(["car", "not-car"].map((group) => arrivedIn(group as "car", 1)), [2, 2]);
  assert.deepEqual(layouts.map(cardGrid), [{ columns: 3, rows: 1 }, { columns: 2, rows: 2 }, { columns: 1, rows: 3 }]);
  for (const progress of forwards) {
    const { columns, rows } = cardGrid(layoutAt(progress * 2));
    assert.ok(columns >= 1 && columns <= 3 && rows >= 1 && rows <= 3);
  }
  assert.ok(higherCells > 0 && higherCells < cellCount);
  assert.deepEqual([widestOffset(0), widestOffset(2 / 3)], [52, 0]);
});

test("the marked raster cell has its old value or its new one, and nothing in between", () => {
  assert.ok(readCell.selected);
  near(readCell.changed, readCell.value * 1.5, 1e-9);
  for (const progress of forwards) assert.ok(Number(maskModel(progress)["cell-before"].opacity) + Number(maskModel(progress)["cell-after"].opacity) <= 1);
});

test("the profile reads its height in the page's own notation", () => {
  assert.equal(String(profileModelIn("de")(1 / 3).height.text), String(profileModelIn("en")(1 / 3).height.text).replace(".", ","));
  assert.deepEqual([0, 1].map((progress) => profileModelIn("en")(progress).along.text), ["0", "100"]);
});

test("the route is longer than the straight line, by its own points", () => {
  assert.ok(DETOUR > 1 && DETOUR < 1.5);
  assert.notDeepEqual(START, DESTINATION);
});

test("the followed cell is steep and in the highest class, and steeper classes lie on steeper ground", () => {
  assert.equal(classAt(FOLLOWED_CELL), 4);
  const slopes: number[][] = [[], [], [], []];
  for (let row = 0; row < ROWS; row += 1) for (let column = 0; column < COLUMNS; column += 1) slopes[classAt({ column, row }) - 1].push(slopeOf({ column, row }));
  const means = slopes.map((list) => list.reduce((sum, value) => sum + value, 0) / list.length);
  means.slice(1).forEach((mean, index) => assert.ok(mean > means[index], `class ${index + 2} is not steeper`));
});

test("a job that is over has a length in months, and one that goes on has none", () => {
  assert.deepEqual([monthsOf(jobPeriods.iip), monthsOf(jobPeriods.nova), monthsOf(jobPeriods.fartak), monthsOf(jobPeriods.safe)], [9, 6, 5, null]);
});
