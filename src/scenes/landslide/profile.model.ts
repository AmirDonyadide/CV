import { linePath, type XY } from "../../geometry/polygon.ts";
import { formatNumber } from "../../i18n/formatNumber.ts";
import type { Locale } from "../../sections/Hero/hero.types.ts";
import { leg, round, type SceneModel } from "../progress.ts";
import { CONTOUR_LEVELS, ELEVATION_RANGE, TRANSECT, contours, profile, profileElevation } from "./terrain.geometry.ts";

// 3B. A contour map above, a profile below, and one sample point that is on
// both. The map and the chart share their horizontal scale, so the sample
// point, its guide and its place on the profile are always in one vertical line.

export const MAP = { x: 60, y: 28, width: 600, height: 264 } as const;
export const CHART = { top: 338, bottom: 462 } as const;

export const toMap = ([u, v]: XY): XY => [MAP.x + MAP.width * u, MAP.y + MAP.height * v];
/** Horizontal position of a share of the transect, on the map and on the chart alike. */
export const xOf = (share: number) => MAP.x + MAP.width * (TRANSECT.from + (TRANSECT.to - TRANSECT.from) * share);
/** Height of an elevation on the chart. */
export const yOf = (value: number) =>
  CHART.bottom - ((value - ELEVATION_RANGE.min) / (ELEVATION_RANGE.max - ELEVATION_RANGE.min)) * (CHART.bottom - CHART.top);

export const TRANSECT_Y = MAP.y + MAP.height * TRANSECT.v;
export const X_A = xOf(0);
export const X_B = xOf(1);

const mapLines = (lines: readonly XY[][]) => lines.map((line) => linePath(line.map(toMap))).join("");
/** Every second contour is drawn a little stronger, as index contours are on a map. */
export const contourPaths = {
  index: contours.filter((_, index) => index % 2 === 0).map((item) => mapLines(item.lines)).join(""),
  intermediate: contours.filter((_, index) => index % 2 === 1).map((item) => mapLines(item.lines)).join(""),
};

const profilePoints: XY[] = profile.map(([share, value]) => [xOf(share), yOf(value)]);
export const profilePath = linePath(profilePoints);
export const profileAreaPath = `${linePath([[X_A, CHART.bottom], ...profilePoints, [X_B, CHART.bottom]])}Z`;
/** One faint line per contour level across the chart. */
export const levelLines = CONTOUR_LEVELS.map((level) => `M${X_A} ${round(yOf(level))}H${X_B}`).join("");

/** How far along the transect the sample point is at each stop. */
export const SAMPLE_STOPS = [0, 0.36, 0.72, 1] as const;
export function sampleShare(progress: number): number {
  const [, second, third, fourth] = SAMPLE_STOPS;
  return second * leg(progress, 0) + (third - second) * leg(progress, 1) + (fourth - third) * leg(progress, 2);
}

/** Stops: contour map, sample the transect, follow the ground, complete profile. */
export const profileModelIn = (locale: Locale): SceneModel => (progress) => {
  const share = sampleShare(progress);
  const x = round(xOf(share));
  const y = round(yOf(profileElevation(share)));
  return {
    sample: { transform: `translate(${x} ${round(TRANSECT_Y)})` },
    guide: { d: `M${x} ${round(TRANSECT_Y)}V${y}` },
    "profile-point": { transform: `translate(${x} ${y})` },
    "profile-reveal": { width: x - X_A + 1 },
    // What the point reads: its height on the scale of the contour levels, and how far along the transect it is.
    height: { text: formatNumber(profileElevation(share), locale, 2) },
    along: { text: String(Math.round(share * 100)) },
    ends: { opacity: leg(progress, 2) },
    "ends-a": { "--x": X_A / 7.2, "--y": (CHART.bottom + 18) / 5, opacity: leg(progress, 2) },
    "ends-b": { "--x": X_B / 7.2, "--y": (CHART.bottom + 18) / 5, opacity: leg(progress, 2) },
  };
};

export const profileModel = profileModelIn("en");
