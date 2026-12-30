import assert from "node:assert/strict";
import { test } from "node:test";
const near = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);

// Consumer invariants: catch unrelated coordinate edits that disconnect diagrams.
import { experienceCopy } from "../sections/Experience/experience.copy.ts";
import { axisYears, jobPeriods, periodOnAxis, studyPeriods, type Period } from "../sections/Experience/experience.geometry.ts";
import { journeyCopy } from "../sections/Journey/journey.copy.ts";
import { journeyNodes } from "../sections/Journey/journey.geometry.ts";

test("the time axis beside the jobs is to scale and says what the dates in the text say", () => {
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const written = ({ from, to }: Period) => [from, to].map((month) => (month ? `${months[month[1] - 1]} ${month[0]}` : "Present")).join(" – ");
  for (const { id, date } of experienceCopy.en.roles) assert.equal(written(jobPeriods[id]), date, id);
  for (const { id, date } of journeyCopy.en.degrees) assert.equal(written(studyPeriods[id]), date, id);

  const year = axisYears[1].top - axisYears[0].top;
  near(periodOnAxis(jobPeriods.iip).height, (9 / 12) * year);
  near(periodOnAxis(jobPeriods.fartak).height, (5 / 12) * year);
  near(periodOnAxis(studyPeriods.milan).height, (31 / 12) * year);
  // The post that goes on reaches the end of the axis, and nothing stands outside it.
  assert.equal(periodOnAxis(jobPeriods.safe).top, 0);
  for (const period of [...Object.values(jobPeriods), ...Object.values(studyPeriods)]) {
    const { top, height } = periodOnAxis(period);
    assert.ok(top >= 0 && height > 0 && top + height <= 1);
  }
});
test("straight route legs share their axis", () => {
  near(journeyNodes.tehran.point.y, journeyNodes.milan.point.y);
  near(journeyNodes.karlsruhe.point.x, journeyNodes.bonn.point.x);
});

import { journeyArc } from "../sections/Journey/journey.geometry.ts";

type XY = { x: number; y: number };
const span = (a: XY, b: XY) => Math.hypot(b.x - a.x, b.y - a.y);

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
