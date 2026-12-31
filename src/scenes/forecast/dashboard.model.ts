import { formatNumber } from "../../i18n/formatNumber.ts";
import type { Locale } from "../../sections/Hero/hero.types.ts";
import { dashboardLabels, type DashboardLabel } from "../copy/forecast.copy.ts";
import { round, span, type NodeFrame, type SceneModel } from "../progress.ts";
import { CHART, dashboardView, dotsPathOf, gapsPathOf, linePathOf, yOfValue, type DashboardView } from "./dashboard.view.ts";
import { siteName, sites, type Metric, type Selection } from "./forecast.data.ts";

// The three examples are one dashboard with three walkthroughs. A walkthrough is a list of selections, each with
// the progress it begins at: scrolling back therefore passes the same selections in the other order.

export interface Turn { at: number; change: Partial<Selection> }
export type Walkthrough = readonly [Turn, ...Turn[]];

const START: Selection = { metric: "demand", product: "ammonia", site: "erlenwerk", year: 2025, compare: false, scope: "site" };

/** One view: a plant is selected, the year moves to 2035, and a second data set is read beside the first. */
export const linkedWalk: Walkthrough = [
  { at: 0, change: {} },
  { at: 0.18, change: { site: "lindenwerk" } },
  { at: 0.44, change: { year: 2030 } },
  { at: 0.54, change: { year: 2035 } },
  { at: 0.78, change: { compare: true } },
];
/** A missing value, a true zero, and a total with its scope. */
export const inspectWalk: Walkthrough = [
  { at: 0, change: { product: "methanol", site: "eschenwerk" } },
  { at: 0.18, change: { year: 2030 } },
  { at: 0.5, change: { site: "birkenwerk" } },
  { at: 0.83, change: { scope: "product" } },
];
/** Two data sets in three quantities, and one pair that cannot be compared. */
export const compareWalk: Walkthrough = [
  { at: 0, change: { site: "lindenwerk", year: 2035, compare: true } },
  { at: 0.18, change: { metric: "cost" } },
  { at: 0.5, change: { metric: "investment" } },
  { at: 0.83, change: { metric: "cost", product: "hvc", site: "eschenwerk" } },
];

/** The selection at a progress value: every turn that has begun, applied in order. */
export const selectionAt = (walk: Walkthrough, progress: number): Selection =>
  Object.assign({}, START, ...walk.filter((turn) => progress >= turn.at).map((turn) => turn.change)) as Selection;

const unitLabel: Readonly<Record<Metric, DashboardLabel>> = { demand: "unitDemand", cost: "unitCost", investment: "unitInvestment" };
const digits: Readonly<Record<Metric, number>> = { demand: 1, cost: 0, investment: 0 };

const signed = (text: string, value: number) => (value > 0 ? `+${text}` : text);

/** What the dashboard says about a selection: the texts of the drawing, and the same in one sentence for a screen reader. */
export function dashboardWords(selection: Selection, view: DashboardView, locale: Locale) {
  const labels = dashboardLabels[locale];
  const { metric, product, compare, scope, year } = selection;
  const unit = labels[unitLabel[metric]];
  const print = (value: number | null) => (value === null ? "–" : formatNumber(value, locale, digits[metric]));
  const plant = scope === "product" ? labels.allPlants : siteName(selection.site);

  const value = view.absent === "not-made" ? labels.notMade
    : view.absent === "not-reported" ? labels.notReported
      : compare && view.valueB !== null ? labels.valuePair.replace("{a}", print(view.valueA)).replace("{b}", print(view.valueB)).replace("{unit}", unit)
        : labels.valueA.replace("{a}", print(view.valueA)).replace("{unit}", unit);
  const { difference } = view;
  const change = compare && difference ? labels.difference.replace("{d}", signed(print(difference.absolute), difference.absolute)).replace("{unit}", unit) : "";
  const percent = difference?.relative === null || !difference ? null : Math.round(difference.relative * 100);
  const share = !compare || view.absent !== null ? ""
    : !difference ? labels.noComparison
      : percent === null ? labels.noShare : labels.against.replace("{p}", signed(formatNumber(percent, locale), percent));
  const scopeText = scope === "product" ? (view.reported === view.makers.length ? labels.totalAll : labels.total).replace("{n}", String(view.reported)).replace("{m}", String(view.makers.length)) : "";
  const support = share || scopeText || (view.valueA === 0 && !compare ? labels.zero : "");
  const sentence = (change ? labels.resultPair : labels.result)
    .replace("{plant}", plant).replace("{product}", labels[product]).replace("{year}", String(year)).replace("{metric}", labels[metric])
    .replace("{value}", [value, change ? "" : support].filter(Boolean).join(", ")).replace("{difference}", change).replace("{share}", share);
  return { labels, unit, plant, value, change, support, sentence, tick: (item: number) => formatNumber(item, locale, metric === "demand" && view.max < 4 ? 1 : 0) };
}

/** Everything that a selection fixes. The second data set comes in with the scroll and is added by the model below. */
function selectionFrame(selection: Selection, locale: Locale): Record<string, NodeFrame> {
  const view = dashboardView(selection);
  const words = dashboardWords(selection, view, locale);
  const { a, b, max, x, valueA, valueB, difference } = view;
  const { labels } = words;
  const frame: Record<string, NodeFrame> = {
    "say-product": { text: labels[selection.product] },
    "say-metric": { text: `${labels[selection.metric]}, ${words.unit}` },
    "say-year": { text: String(selection.year) },
    "say-set": { text: selection.compare ? labels.setBoth : labels.setA },
    "say-plant": { text: words.plant },
    "say-value": { text: words.change || words.value, "data-kind": view.absent ? "absent" : "value" },
    "say-support": { text: words.change ? `${words.support} · ${words.value}` : words.support },
    "line-a": { d: linePathOf(a, max), "data-role": selection.compare ? "reference" : "main" },
    "dots-a": { d: dotsPathOf(a, max), "data-role": selection.compare ? "reference" : "main" },
    "line-b": { d: linePathOf(b, max) },
    "dots-b": { d: dotsPathOf(b, max) },
    "key-a": { "data-role": selection.compare ? "reference" : "main" },
    gaps: { d: gapsPathOf(a) + (selection.compare ? gapsPathOf(b) : "") },
    cursor: { transform: `translate(${x} 0)` },
    "marker-a": { cx: x, cy: valueA === null ? CHART.bottom : yOfValue(valueA, max), opacity: valueA === null ? 0 : 1, "data-role": selection.compare ? "reference" : "main" },
    "marker-b": { cx: x, cy: valueB === null ? CHART.bottom : yOfValue(valueB, max), opacity: valueB === null ? 0 : 1 },
    bracket: { d: difference && valueA !== null && valueB !== null ? `M${x + 9} ${yOfValue(valueA, max)}h6V${yOfValue(valueB, max)}h-6` : "M0 0" },
  };
  view.ticks.forEach((tick, index) => {
    frame[`tick-${index}`] = { text: words.tick(tick) };
  });
  sites.forEach(({ id }) => {
    const mark = view.marks[id];
    frame[`site-${id}`] = { "data-state": mark.state, "data-chosen": mark.chosen ? "yes" : "no" };
    frame[`circle-${id}`] = { r: mark.radius };
  });
  return frame;
}

/** The dashboard along a walkthrough. With `byHand` it shows that selection, whatever the progress is. */
export function dashboardModel(walk: Walkthrough, locale: Locale, byHand: Selection | null = null): SceneModel {
  const known = new Map<string, Record<string, NodeFrame>>();
  const compared = walk.find((turn) => turn.change.compare);
  return (progress) => {
    const selection = byHand ?? selectionAt(walk, progress);
    const key = JSON.stringify(selection);
    const fixed = known.get(key) ?? selectionFrame(selection, locale);
    known.set(key, fixed);
    // Data set B is drawn in from the left once it is asked for. In a walkthrough that begins with it, it is there at once.
    const drawn = !selection.compare ? 0 : byHand !== null || !compared || compared.at === 0 ? 1 : span(progress, compared.at, compared.at + 0.12);
    return {
      ...fixed,
      "reveal-b": { width: round((CHART.width - CHART.left) * drawn) },
      "second-set": { opacity: selection.compare ? 1 : 0 },
      "second-mark": { opacity: drawn >= 1 ? 1 : 0 },
    };
  };
}
