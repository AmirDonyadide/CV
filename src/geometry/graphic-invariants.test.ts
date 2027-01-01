import assert from "node:assert/strict";
import { test } from "node:test";
const near = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);

// Consumer invariants: catch unrelated coordinate edits that disconnect diagrams.
import { experienceCopy } from "../sections/Experience/experience.copy.ts";
import { jobPeriods, studyPeriods, timeAxis, type Period } from "../sections/Experience/experience.geometry.ts";
import { journeyCopy } from "../sections/Journey/journey.copy.ts";
import { journeyLabel, journeyNodes } from "../sections/Journey/journey.geometry.ts";

test("the time axis beside the jobs is to scale and says what the dates in the text say", () => {
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const written = ({ from, to }: Period) => [from, to].map((month) => (month ? `${months[month[1] - 1]} ${month[0]}` : "Present")).join(" – ");
  for (const { id, date } of experienceCopy.en.roles) assert.equal(written(jobPeriods[id]), date, id);
  for (const { id, date } of journeyCopy.en.degrees) assert.equal(written(studyPeriods[id]), date, id);

  // Before 2027, in it, on its first day and long after: the measure is the same everywhere on the axis.
  for (const day of [new Date(2026, 9, 1), new Date(2026, 11, 31), new Date(2027, 0, 1), new Date(2027, 6, 15), new Date(2031, 1, 28)]) {
    const { years, place } = timeAxis(day);
    const year = years[1].top - years[0].top;
    years.slice(1).forEach(({ top }, index) => near(top - years[index].top, year));
    near(place(jobPeriods.iip).height, (9 / 12) * year);
    near(place(jobPeriods.fartak).height, (5 / 12) * year);
    near(place(studyPeriods.milan).height, (31 / 12) * year);
    for (const period of [...Object.values(jobPeriods), ...Object.values(studyPeriods)]) {
      const { top, height } = place(period);
      assert.ok(top >= 0 && height > 0 && top + height <= 1);
    }
  }
});

const marked = (day: Date) => timeAxis(day).years.map(({ year }) => year);

test("the time axis marks every year from 2018 to 2027 and goes on with the calendar, but no job runs past today", () => {
  const always = [2027, 2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018];
  assert.deepEqual(marked(new Date(2026, 9, 1)), always);
  assert.deepEqual(marked(new Date(2027, 11, 31)), always);
  assert.deepEqual(marked(new Date(2028, 0, 1)), [2028, ...always]);

  // In October 2026 three months are left until the line of 2027: the post at SAFE stops short of it by as much.
  const autumn = timeAxis(new Date(2026, 9, 1));
  near(autumn.years[0].top, 0);
  near(autumn.years[always.length - 1].top, 1);
  near(autumn.place(jobPeriods.safe).top, 3 / (9 * 12));
  // From 2027 on it crosses that line and ends where the axis ends.
  const later = timeAxis(new Date(2027, 6, 1));
  near(later.place(jobPeriods.safe).top, 0);
  near(later.years[0].top, 6 / (9 * 12 + 6));
});
test("straight route legs share their axis", () => {
  near(journeyNodes.tehran.point.y, journeyNodes.milan.point.y);
  near(journeyNodes.karlsruhe.point.x, journeyNodes.bonn.point.x);
});

import { journeyArc, journeyRoute, stationShares } from "../sections/Journey/journey.geometry.ts";

type XY = { x: number; y: number };
const span = (a: XY, b: XY) => Math.hypot(b.x - a.x, b.y - a.y);

test("education leaders drop to the degree cities and run right to the exchange cities", () => {
  for (const [city, node] of Object.entries(journeyNodes)) {
    const label = journeyLabel(node);
    const { x, y } = node.point;
    const line = /^M(\d+) (\d+)L(\d+) (\d+)$/.exec(label.leader);
    assert.ok(line, city);
    const [, startX, startY, endX, endY] = line.map(Number);
    assert.deepEqual([startX, startY], [x, y], city);
    if (city === "tehran" || city === "milan") {
      assert.deepEqual([endX, endY], [x, y + 82], city);
      assert.deepEqual([label.x, label.y], [endX, endY], city);
    } else {
      near(label.y, y);
      near(endY, y);
      assert.ok(endX > x + node.radius && endX < label.x, city);
    }
  }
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

test("the education route is one line through all four stations, without a gap or a corner", () => {
  assert.equal(journeyRoute.match(/M/g)?.length, 1, "it is never lifted off the page");
  const numbers = (journeyRoute.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const points = Array.from({ length: numbers.length / 2 }, (_, index) => ({ x: numbers[index * 2], y: numbers[index * 2 + 1] }));
  const stops = points.filter((_, index) => index % 3 === 0);
  const { tehran, milan, karlsruhe, bonn } = journeyNodes;
  const at = [tehran, milan, karlsruhe, bonn].map((node) => stops.findIndex((stop) => span(stop, node.point) < 0.01));
  assert.ok(at.every((index, order) => index >= 0 && (order === 0 || index > at[order - 1])), "the stations lie on it in their order");
  assert.deepEqual([at[0], at[3]], [0, stops.length - 1]);
  // Between two stations each curve goes on in the direction of the one before.
  for (let stop = 1; stop < stops.length - 1; stop += 1) {
    if (stop === at[2]) continue;
    const [before, here, after] = [points.slice(0, stop * 3).reverse().find((point) => span(point, stops[stop]) > 0.01) as XY, stops[stop], points.slice(stop * 3 + 1).find((point) => span(point, stops[stop]) > 0.01) as XY];
    const [into, out] = [Math.atan2(here.y - before.y, here.x - before.x), Math.atan2(after.y - here.y, after.x - here.x)];
    assert.ok(Math.abs(into - out) < 0.02, `a corner at ${here.x} ${here.y}`);
  }
  assert.equal(stationShares.length, 4);
  assert.deepEqual([stationShares[0], Math.round(stationShares[3] * 1e6) / 1e6], [0, 1]);
  // Tehran to Milan is straight, so its share gives the length of the whole: a little more than from station to station as the crow flies.
  const [whole, direct] = [span(tehran.point, milan.point) / stationShares[1], span(tehran.point, milan.point) + span(milan.point, karlsruhe.point) + span(karlsruhe.point, bonn.point)];
  assert.ok(whole > direct && whole < 1.15 * direct, `${whole} against ${direct}`);
  assert.ok(stationShares[1] < stationShares[2] && stationShares[2] < 1);
});

test("only a job without an end goes on, and its date says so in every language", () => {
  for (const [locale, { roles, present }] of Object.entries(experienceCopy)) {
    for (const { id, date, current } of roles) {
      const goesOn = jobPeriods[id].to === null;
      assert.equal(Boolean(current), goesOn, `${locale} ${id}`);
      assert.equal(date.endsWith(` ${present}`), goesOn, `${locale} ${id}: ${date}`);
    }
  }
});
