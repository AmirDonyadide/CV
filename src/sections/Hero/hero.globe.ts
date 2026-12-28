import type { XY } from "../../geometry/polygon.ts";
import { coastlines } from "./hero.coastlines.ts";

// The globe the story starts with, in the drawing's own units (820 by 560). It is seen from far away
// (an orthographic view) and leans a little. Nothing on it is worked out again while the page
// scrolls: the camera moves in on one place, so the whole globe only needs a transform.

export const GLOBE = { x: 395, y: 280, radius: 204 } as const;
/** The place the camera moves in on: the valley's centre, as it lies on the globe. */
export const GLOBE_FOCUS = { x: 395, y: 230 } as const;

const RADIANS = Math.PI / 180;
/** Longitude and latitude in the middle of the disc, and how far the globe leans to the left. */
const VIEW = { longitude: 4, latitude: 32, lean: 15 } as const;
const sinView = Math.sin(VIEW.latitude * RADIANS);
const cosView = Math.cos(VIEW.latitude * RADIANS);
const sinLean = Math.sin(VIEW.lean * RADIANS);
const cosLean = Math.cos(VIEW.lean * RADIANS);

/** A place on the drawing, and how far it faces the viewer: above 0 it is on the near side. */
export function onGlobe([longitude, latitude]: XY): readonly [x: number, y: number, facing: number] {
  const a = (longitude - VIEW.longitude) * RADIANS;
  const b = latitude * RADIANS;
  const east = Math.cos(b) * Math.sin(a);
  const south = sinView * Math.cos(b) * Math.cos(a) - cosView * Math.sin(b);
  return [
    GLOBE.x + GLOBE.radius * (cosLean * east + sinLean * south),
    GLOBE.y + GLOBE.radius * (cosLean * south - sinLean * east),
    cosView * Math.cos(b) * Math.cos(a) + sinView * Math.sin(b),
  ];
}

const print = (x: number, y: number) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;

/** Cuts the corners of a closed ring once, so a coast bends instead of breaking at every point. */
function soften(ring: readonly XY[]): XY[] {
  const points: XY[] = [];
  for (let index = 1; index < ring.length; index += 1) {
    const [ax, ay] = ring[index - 1];
    const [bx, by] = ring[index];
    // A long edge is only a far coast or the back of the globe; it gets points of its own to follow the sphere.
    const parts = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 9));
    for (let part = 0; part < parts; part += 1) {
      for (const share of [(part + 0.22) / parts, (part + 0.78) / parts]) points.push([ax + (bx - ax) * share, ay + (by - ay) * share]);
    }
  }
  points.push(points[0]);
  return points;
}

/** The near side of a line on the globe; it is broken where it goes over the horizon. */
function nearSide(points: readonly XY[]): string {
  let path = "";
  let drawing = false;
  for (const place of points) {
    const [x, y, facing] = onGlobe(place);
    if (facing > 0) path += `${drawing ? "L" : "M"}${print(x, y)}`;
    drawing = facing > 0;
  }
  return path;
}

/** A land mass as an area: what lies beyond the horizon is laid on the rim of the disc. */
function landArea(ring: readonly XY[]): string {
  const places = ring.map(onGlobe);
  if (!places.some(([, , facing]) => facing > 0)) return "";
  return `${places.map(([x, y, facing], index) => {
    const reach = facing > 0 ? 1 : GLOBE.radius / Math.hypot(x - GLOBE.x, y - GLOBE.y);
    return `${index ? "L" : "M"}${print(GLOBE.x + (x - GLOBE.x) * reach, GLOBE.y + (y - GLOBE.y) * reach)}`;
  }).join("")}Z`;
}

/** Longitudes at which a circle of latitude enters and leaves the land, in order. */
function shoresAt(latitude: number, rings: readonly (readonly XY[])[]): number[] {
  const crossings: number[] = [];
  for (const ring of rings) {
    for (let index = 1; index < ring.length; index += 1) {
      const [ax, ay] = ring[index - 1];
      const [bx, by] = ring[index];
      if ((ay > latitude) === (by > latitude)) continue;
      const longitude = ax + ((latitude - ay) / (by - ay)) * (bx - ax);
      const next = crossings.findIndex((other) => other > longitude);
      crossings.splice(next === -1 ? crossings.length : next, 0, longitude);
    }
  }
  return crossings;
}

/** Degrees between two dots of the land's stipple, along a circle of latitude and from one to the next. */
const DOT_STEP = 2.5;

/** Dots on the land, on circles of latitude, in two halves that lie like the two colours of a chessboard. */
function stipple(rings: readonly (readonly XY[])[]): [string, string] {
  const halves: [string, string] = ["", ""];
  for (let row = 0; row * DOT_STEP < 164; row += 1) {
    const latitude = -80 + row * DOT_STEP;
    const step = DOT_STEP / Math.cos(latitude * RADIANS);
    const shores = shoresAt(latitude, rings);
    for (let index = 0; index + 1 < shores.length; index += 2) {
      for (let place = Math.ceil((shores[index] + 0.6) / step); place * step < shores[index + 1] - 0.6; place += 1) {
        const [x, y, facing] = onGlobe([place * step, latitude]);
        // Close to the rim the dots would run into a solid edge.
        if (facing > 0.13) halves[Math.abs(place + row) % 2] += `M${print(x, y)}h0`;
      }
    }
  }
  return halves;
}

const circleOfLatitude = (latitude: number) => Array.from({ length: 91 }, (_, index): XY => [VIEW.longitude - 180 + index * 4, latitude]);
const meridian = (longitude: number) => Array.from({ length: 41 }, (_, index): XY => [longitude, -80 + index * 4]);

export interface GlobeArt {
  /** Meridians and circles of latitude, 20 degrees apart. */
  graticule: string;
  land: string;
  coast: string;
  /** The land's dots in two halves: a small globe shows only the first. */
  dots: readonly [string, string];
}

export function drawGlobe(): GlobeArt {
  const rings = coastlines.map(soften);
  return {
    graticule: [
      ...Array.from({ length: 18 }, (_, index) => meridian(-176 + index * 20)),
      ...[-60, -40, -20, 0, 20, 40, 60, 80].map(circleOfLatitude),
    ].map(nearSide).join(""),
    land: rings.map(landArea).join(""),
    coast: rings.map(nearSide).join(""),
    dots: stipple(rings),
  };
}
