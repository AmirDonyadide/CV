import { round } from "../progress.ts";
import {
  addsUp, differenceOf, makersOf, outputs, productTotal, siteSeries, sites, years, type Difference, type Outputs, type Selection, type SiteId,
} from "./forecast.data.ts";

// What the dashboard draws for one selection. The map, the chart, the marker and the numbers are all worked out
// here from the same values, so none of them can show another selection than the rest.

/** The chart's own drawing, 380 x 270 units, and the part of it the lines are drawn in. */
export const CHART = { width: 380, height: 270, left: 46, right: 362, top: 22, bottom: 236 } as const;
export const MAP = { width: 300, height: 270 } as const;

/** Steps of a scale that a reader can divide in their head. */
const STEPS = [0.2, 0.3, 0.5, 1, 2, 3, 5, 10, 20, 30, 50, 100, 200, 300, 400, 500];
/** The end of a scale that holds `highest`, in four equal steps. */
export function scaleFor(highest: number): { max: number; step: number } {
  const step = STEPS.find((item) => item * 4 >= highest) ?? Math.ceil(highest / 4);
  return { max: step * 4, step };
}

export const xOfYear = (index: number) => round(CHART.left + 18 + ((CHART.right - CHART.left - 36) * index) / (years.length - 1));
export const yOfValue = (value: number, max: number) => round(CHART.bottom - (value / max) * (CHART.bottom - CHART.top));

type Values = readonly (number | null)[];
/** A line through the reported values. It breaks where a value is missing, and does not pretend to know what lies between. */
export function linePathOf(values: Values, max: number): string {
  return values.map((value, index) => (value === null ? "" : `${index > 0 && values[index - 1] !== null ? "L" : "M"}${xOfYear(index)} ${yOfValue(value, max)}`)).join("");
}
/** One dot for each reported value, as strokes without length with round ends. */
export const dotsPathOf = (values: Values, max: number) => values.map((value, index) => (value === null ? "" : `M${xOfYear(index)} ${yOfValue(value, max)}h0`)).join("");
/** The years without a value, marked on the axis. */
export const gapsPathOf = (values: Values) => values.map((value, index) => (value === null ? `M${xOfYear(index) - 5} ${CHART.bottom - 5}l10 -10m-10 0l10 10` : "")).join("");

const NONE: Values = years.map(() => null);
const LARGEST = 17;
const SMALLEST = 4;

export interface DashboardView {
  /** What the lines are drawn through. A total stands in them only for the years in which every plant reported. */
  a: Values;
  b: Values;
  max: number;
  ticks: readonly number[];
  /** Where the year stands on the chart, and the marked values. */
  x: number;
  valueA: number | null;
  valueB: number | null;
  difference: Difference | null;
  /** Why there is no value: the plant does not make the product, or none was reported. */
  absent: "not-made" | "not-reported" | null;
  /** Plants that reported, of those that make the product. */
  reported: number;
  makers: readonly SiteId[];
  marks: Readonly<Record<SiteId, { radius: number; state: "value" | "zero" | "missing" | "not-made"; chosen: boolean }>>;
}

export function dashboardView(selection: Selection, data: Outputs = outputs): DashboardView {
  const { metric, product, site, year, scope } = selection;
  const makers = makersOf(product, data);
  const at = years.indexOf(year);
  const totals = (set: "A" | "B") => (addsUp(metric) ? years.map((item) => productTotal(data, metric, product, item, set)) : null);
  const values = (set: "A" | "B"): Values => (scope === "product" ? totals(set)?.map(({ value }) => value) : siteSeries(data, selection, set)) ?? NONE;
  const [a, b] = [values("A"), values("B")];
  // A total that some plants are missing from is no fall in the total: the line leaves it out and marks the gap.
  const line = (set: "A" | "B", all: Values): Values => (scope === "product" ? totals(set)?.map(({ value, reported, makers: of }) => (reported < of ? null : value)) ?? NONE : all);
  // The scale holds both data sets, so it does not jump when the second one is shown.
  const { max, step } = scaleFor(Math.max(0, ...[...a, ...b].filter((value) => value !== null)));
  const valueA = a[at];
  const valueB = b[at];

  const inYear = (id: SiteId) => data[metric][selection.compare ? "B" : "A"][product][id]?.[at];
  const highest = Math.max(0, ...makers.map((id) => inYear(id) ?? 0));
  const marks = Object.fromEntries(sites.map(({ id }) => {
    const value = inYear(id);
    const state = value === undefined ? "not-made" as const : value === null ? "missing" as const : value === 0 ? "zero" as const : "value" as const;
    // The area of a mark follows its value, as an area is what the eye compares.
    const radius = state === "value" && highest > 0 ? Math.max(SMALLEST, LARGEST * Math.sqrt((value as number) / highest)) : SMALLEST;
    return [id, { radius: round(radius), state, chosen: scope === "product" ? makers.includes(id) : id === site }];
  })) as unknown as DashboardView["marks"];

  return {
    a: line("A", a), b: line("B", b), max, ticks: [0, 1, 2, 3, 4].map((item) => round(item * step)),
    x: xOfYear(at),
    valueA,
    valueB,
    difference: differenceOf(valueA, valueB),
    absent: valueA !== null ? null : scope === "site" && !makers.includes(site) ? "not-made" : "not-reported",
    reported: productTotal(data, metric, product, year, "A").reported,
    makers,
    marks,
  };
}
