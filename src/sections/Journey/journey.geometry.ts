import { point } from "../../geometry/geometry.ts";
export const journeySize = { width: 1420, height: 650 };
const degreeY = 80;
const exchangeX = 1125;
export const journeyNodes = {
  tehran: { point: { x: 70, y: degreeY }, radius: 17, primary: true, terminal: false },
  milan: { point: { x: 635, y: degreeY }, radius: 17, primary: true, terminal: false },
  karlsruhe: { point: { x: exchangeX, y: 240 }, radius: 14, primary: false, terminal: false },
  bonn: { point: { x: exchangeX, y: 486 }, radius: 19, primary: false, terminal: true },
} as const;
const { tehran, milan, karlsruhe, bonn } = journeyNodes;
const bend = { x: 903, y: 160 };

/** The SVG leader and the HTML city name share an anchor in the route's viewBox. */
export function journeyLabel(node: (typeof journeyNodes)[keyof typeof journeyNodes]) {
  const { x, y } = node.point;
  const end = node.primary ? { x, y: y + 82 } : { x: x + 35, y };
  return {
    x: end.x + (node.primary ? 0 : 5),
    y: end.y,
    leader: `M${point(node.point)}L${point(end)}`,
  };
}

type Point = { readonly x: number; readonly y: number };
type Curve = readonly [control1: Point, control2: Point, to: Point];

/** The way from station to station, piece by piece: each piece starts where the one before it has ended, and in its direction. */
const legs: readonly (readonly Curve[])[] = [
  [[tehran.point, milan.point, milan.point]],
  [
    [{ x: milan.point.x + 145, y: milan.point.y }, { x: bend.x - 67, y: milan.point.y }, bend],
    [{ x: bend.x + 42, y: bend.y + 50 }, { x: karlsruhe.point.x - 157, y: karlsruhe.point.y }, { x: karlsruhe.point.x - 81, y: karlsruhe.point.y }],
    [{ x: karlsruhe.point.x - 81, y: karlsruhe.point.y }, karlsruhe.point, karlsruhe.point],
  ],
  [[{ x: karlsruhe.point.x - 72, y: karlsruhe.point.y + 52 }, { x: bonn.point.x - 72, y: bonn.point.y - 52 }, bonn.point]],
];

/** The whole route in one line, Tehran to Bonn. It is drawn twice: once as it lies there, and once as far as it is travelled. */
export const journeyRoute = `M${point(tehran.point)}${legs.flat().map((curve) => `C${curve.map(point).join(" ")}`).join("")}`;

/**
 * The length every drawn line of the route counts as, whatever size it has on the page: the timeline draws a share
 * of it. It is a large number because GSAP moves a dash in whole units.
 */
export const LINE_LENGTH = 10000;

/** Length of a curve, walked in short straight steps. */
function lengthOf(from: Point, [control1, control2, to]: Curve): number {
  const at = (axis: "x" | "y", t: number) => (1 - t) ** 3 * from[axis] + 3 * (1 - t) ** 2 * t * control1[axis] + 3 * (1 - t) * t ** 2 * control2[axis] + t ** 3 * to[axis];
  const steps = 48;
  return Array.from({ length: steps }, (_, index) => Math.hypot(
    at("x", (index + 1) / steps) - at("x", index / steps),
    at("y", (index + 1) / steps) - at("y", index / steps),
  )).reduce((sum, step) => sum + step, 0);
}

/** Where the stations lie on that line, as shares of its length: 0 for Tehran, 1 for Bonn. */
export const stationShares: readonly number[] = (() => {
  let from: Point = tehran.point;
  const lengths = legs.map((leg) => leg.reduce((sum, curve) => {
    const length = lengthOf(from, curve);
    from = curve[2];
    return sum + length;
  }, 0));
  const whole = lengths.reduce((sum, length) => sum + length, 0);
  let gone = 0;
  return [0, ...lengths.map((length) => (gone += length) / whole)];
})();

// The dashed arc between the two degree cities. It leaves and reaches both
// rings at the same angle and distance, so it reads as one span between them.
const ARC_CLEARANCE = 8;
const arcReach = (tehran.radius + ARC_CLEARANCE) * Math.SQRT1_2;
const arcStart = { x: tehran.point.x + arcReach, y: tehran.point.y - arcReach };
const arcEnd = { x: milan.point.x - arcReach, y: milan.point.y - arcReach };
const arcSpan = arcEnd.x - arcStart.x;
const roundArc = (value: number) => Math.round(value * 10) / 10;
export const journeyArc = `M${roundArc(arcStart.x)} ${roundArc(arcStart.y)}C${roundArc(arcStart.x + arcSpan * 0.32)} ${roundArc(arcStart.y - 96)} ${roundArc(arcEnd.x - arcSpan * 0.32)} ${roundArc(arcEnd.y - 96)} ${roundArc(arcEnd.x)} ${roundArc(arcEnd.y)}`;
