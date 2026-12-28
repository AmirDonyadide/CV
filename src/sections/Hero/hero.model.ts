import { mix, span, type SceneFrame } from "../../scenes/progress.ts";
import { GLOBE, GLOBE_FOCUS } from "./hero.globe.ts";
import {
  DESTINATION, LAND, PLAN_FLAT, PLAN_TALL, ROUTE_LENGTH, START, alongRoute, drawMountains, houses, raiseHouse, riverMouth, treeTransform, trees,
} from "./hero.valley.ts";

// "From orbit to the bridge": the hero's one scene as a pure function of progress. 0 is the globe,
// 1 the finished route. The same progress always gives the same picture, so the scene runs backwards
// as it runs forwards, whatever the speed. The camera never cuts: it moves in on one place of the
// globe, that place grows into a block of land, the land lies down and its mountains rise, and the
// route takes the bridge.

export const HERO_VIEW = { width: 820, height: 560 } as const;

/** The three named parts of the story, and the progress each of them starts at. */
export const HERO_PHASES = [0, 0.3, 0.625] as const;
export type HeroPhase = 0 | 1 | 2;
export const phaseAt = (progress: number): HeroPhase => (progress < HERO_PHASES[1] ? 0 : progress < HERO_PHASES[2] ? 1 : 2);

/** When each move happens, as shares of the whole. The scene is complete at 0.92 and rests until the end. */
export const HERO_TIMING = {
  approach: [0, 0.43],
  globeFades: [0.045, 0.26],
  frameOpens: [0.015, 0.12],
  frameFades: [0.06, 0.2],
  contours: [0.05, 0.26],
  tips: [0.235, 0.52],
  beamFades: [0.25, 0.41],
  rises: [0.28, 0.59],
  satelliteLeaves: [0.31, 0.46],
  settles: [0.29, 0.42],
  builds: [0.36, 0.56],
  road: [0.39, 0.52],
  bridge: [0.44, 0.49],
  straightLineFades: [0.5, 0.62],
  route: [0.565, 0.885],
  arrives: [0.84, 0.92],
} as const;

const during = (progress: number, [from, to]: readonly [number, number]) => span(progress, from, to);
/** A move that answers the first notch of a wheel: it starts at full speed and comes to rest softly. */
const glide = (progress: number, from: number, to: number) => 1 - (1 - Math.min(1, Math.max(0, (progress - from) / (to - from)))) ** 1.7;

/** How large the land is when the story starts: it lies inside the frame on the globe. */
const FAR = 0.173;
/** The frame touches all four corners of the land. */
const FRAME = 385;

/** A part that has faded out is taken out of the picture as well, so the browser has nothing to paint for it. */
const shown = (opacity: number) => ({ opacity: Math.round(opacity * 1000) / 1000, visibility: opacity > 0 ? "visible" : "hidden" });

const print = (value: number) => Math.round(value * 100) / 100;
const place = (x: number, y: number) => `translate(${print(x)} ${print(y)})`;

/** Where the camera is: the middle of the land on the page, its size, how far it has tipped over and its mountains have risen. */
export function cameraAt(progress: number) {
  const near = during(progress, HERO_TIMING.approach);
  const tipped = during(progress, HERO_TIMING.tips);
  return {
    x: mix(GLOBE_FOCUS.x, 410, near),
    y: mix(GLOBE_FOCUS.y, 322, near),
    // Each step of the way in enlarges the land by the same factor, as a real approach does.
    size: FAR ** (1 - glide(progress, ...HERO_TIMING.approach)),
    tipped,
    tall: mix(PLAN_TALL, PLAN_FLAT, tipped),
    lift: during(progress, HERO_TIMING.rises),
  };
}

// The satellite's path: an ellipse around the globe, leaning like the globe does.
export const ORBIT = { halfLength: 337, halfWidth: 89, lean: -30 } as const;
const orbitCos = Math.cos((ORBIT.lean * Math.PI) / 180);
const orbitSin = Math.sin((ORBIT.lean * Math.PI) / 180);
export function onOrbit(angle: number) {
  const x = ORBIT.halfLength * Math.cos(angle);
  const y = ORBIT.halfWidth * Math.sin(angle);
  return { x: GLOBE.x + x * orbitCos - y * orbitSin, y: GLOBE.y + x * orbitSin + y * orbitCos };
}

/** The beam from the satellite: two lines that touch the lit spot on the ground, and the spot's far edge. */
function beamPath(from: { x: number; y: number }, spot: { x: number; y: number; rx: number; ry: number }) {
  // Seen with the ground's foreshortening taken out, the spot is a circle.
  const squash = spot.rx / spot.ry;
  const dx = from.x - spot.x;
  const dy = (from.y - spot.y) * squash;
  const towards = Math.atan2(dy, dx);
  const open = Math.acos(Math.min(1, spot.rx / Math.hypot(dx, dy)));
  const touch = (angle: number) => `${print(spot.x + spot.rx * Math.cos(angle))} ${print(spot.y + spot.ry * Math.sin(angle))}`;
  return `M${print(from.x)} ${print(from.y)}L${touch(towards + open)}A${print(spot.rx)} ${print(spot.ry)} 0 1 1 ${touch(towards - open)}Z`;
}

const AMBER = [255, 194, 119] as const;
const LIGHT = [240, 248, 248] as const;
const CYAN = [92, 214, 247] as const;
/** From amber to cyan by way of white: half-way between the two themselves lies a dull grey. */
const blend = (share: number) => {
  const [from, to, part] = share < 0.5 ? [AMBER, LIGHT, share * 2] : [LIGHT, CYAN, share * 2 - 1];
  return `rgb(${from.map((value, index) => Math.round(mix(value, to[index], part))).join(" ")})`;
};

export function heroModel(progress: number): SceneFrame {
  const camera = cameraAt(progress);
  const { x, y, size, tall, lift, tipped } = camera;
  const at = ([planX, planY]: readonly [number, number]) => [x + size * planX, y + size * planY * tall] as const;

  // The globe is enlarged around the place the camera moves in on, so that place never leaves the frame.
  const globeSize = mix(1, 1.24, glide(progress, 0, 0.36));
  const orbitAngle = mix(0.2, -0.05, glide(progress, 0, 0.46)) * Math.PI;
  const satellite = onOrbit(orbitAngle);
  const trailStart = onOrbit(Math.PI);

  // The beam rests on the river first and then moves over the land to the mountain on the right.
  const scan = span(progress, 0.02, 0.4);
  const spotRadius = mix(28, 56, scan);
  const spot = { x: x + size * mix(4, 112, scan), y: y + size * mix(-6, -112, scan) * tall, rx: spotRadius, ry: spotRadius * tall };
  const facing = (Math.atan2(satellite.y - spot.y, satellite.x - spot.x) * 180) / Math.PI;

  const [startX, startY] = at(START);
  const [endX, endY] = at(DESTINATION);
  const markerSize = 0.92 * size ** 0.2;
  const arrived = during(progress, HERO_TIMING.arrives);
  const drawn = during(progress, HERO_TIMING.route);
  const [headX, headY] = alongRoute(drawn);

  const corner = LAND.halfDepth * tall;
  const thick = LAND.thickness * tipped;
  const edge = (offset: number) => corner * (1 - Math.abs(offset) / LAND.halfWidth);
  const deep = 9 * tipped;
  const mouth = (shore: number) => `M${print(shore)} ${print(edge(shore))}L0 ${print(corner)}V${print(corner + deep)}Q${print(shore * 0.55)} ${print(edge(shore * 0.55) + deep)} ${print(shore)} ${print(edge(shore))}Z`;
  const stratum = (share: number) => `M${-LAND.halfWidth} ${print(thick * share)}L0 ${print(corner + thick * share)}L${LAND.halfWidth} ${print(thick * share)}`;

  const frame: Record<string, SceneFrame[string]> = {
    globe: {
      transform: `${place(x, y)} scale(${Math.round(globeSize * 1000) / 1000}) ${place(-GLOBE_FOCUS.x, -GLOBE_FOCUS.y)}`,
      ...shown(1 - during(progress, HERO_TIMING.globeFades)),
    },
    orbit: { ...shown(1 - during(progress, HERO_TIMING.globeFades)) },
    trail: { d: `M${print(trailStart.x)} ${print(trailStart.y)}A${ORBIT.halfLength} ${ORBIT.halfWidth} ${ORBIT.lean} 0 0 ${print(satellite.x)} ${print(satellite.y)}` },
    frame: { transform: place(x, y), ...shown(1 - during(progress, HERO_TIMING.frameFades)) },
    "frame-ground": { r: print(FRAME * size), ...shown(1 - during(progress, HERO_TIMING.frameOpens)) },
    "frame-ring": { r: print(FRAME * size) },
    "frame-ticks": { d: [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => `M${print(dx * (FRAME * size - 4))} ${print(dy * (FRAME * size - 4))}L${print(dx * (FRAME * size + 9))} ${print(dy * (FRAME * size + 9))}`).join("") },
    satellite: { transform: `${place(satellite.x, satellite.y)} rotate(${print(facing)}) scale(${print(mix(1.1, 0.74, scan))})`, ...shown(1 - during(progress, HERO_TIMING.satelliteLeaves)) },
    beam: { ...shown(1 - during(progress, HERO_TIMING.beamFades)) },
    "beam-cone": { d: beamPath(satellite, spot) },
    "beam-spot": { cx: print(spot.x), cy: print(spot.y), rx: print(spot.rx), ry: print(spot.ry) },

    land: { transform: `${place(x, y)} scale(${Math.round(size * 10000) / 10000})` },
    plan: { transform: `scale(1 ${Math.round((tall / PLAN_FLAT) * 10000) / 10000})` },
    "side-left": { d: `M${-LAND.halfWidth} 0L0 ${print(corner)}v${print(thick)}L${-LAND.halfWidth} ${print(thick)}Z` },
    "side-right": { d: `M${LAND.halfWidth} 0L0 ${print(corner)}v${print(thick)}L${LAND.halfWidth} ${print(thick)}Z` },
    strata: { d: stratum(0.45) + stratum(0.76), ...shown(tipped) },
    // The river runs off the block at the near corner: both sides of the block cut through its water.
    "mouth-left": { d: mouth(riverMouth.left), ...shown(tipped) },
    "mouth-right": { d: mouth(riverMouth.right), ...shown(tipped) },
    // Far away the land would lose its lines: its outline and the banks stay as strong as they are up close.
    "land-edge": { "--far": print(size ** -0.75) },
    banks: { "--far": print(size ** -0.45) },
    mountains: { ...shown(during(progress, HERO_TIMING.contours)) },
    town: { ...shown(during(progress, HERO_TIMING.settles)) },
    road: { ...shown(during(progress, HERO_TIMING.road)) },
    // The bridge comes quickly: half there, the river and the road's ends would show through it.
    bridge: { ...shown(during(progress, HERO_TIMING.bridge)) },
    parapet: { ...shown(during(progress, HERO_TIMING.bridge)) },

    "straight-line": { x1: print(startX), y1: print(startY), x2: print(endX), y2: print(endY), ...shown(0.92 * (1 - during(progress, HERO_TIMING.straightLineFades))) },
    route: { ...shown(drawn > 0 ? 1 : 0) },
    "route-line": { "stroke-dashoffset": print(ROUTE_LENGTH * (1 - drawn)) },
    "route-head": { transform: place(headX, headY), ...shown(drawn > 0 && drawn < 1 ? 1 : 0) },
    start: { transform: `${place(startX, startY)} scale(${print(markerSize)})` },
    destination: { transform: `${place(endX, endY)} scale(${print(markerSize)})`, color: blend(arrived) },
    arrival: { r: print(15 + 8 * arrived), ...shown(0.6 * arrived) },
  };

  drawMountains(tall, lift).forEach(({ body, tints, ridge, strong, fine }, index) => {
    frame[`mountain-${index}-body`] = { d: body };
    tints.forEach((tint, step) => {
      frame[`mountain-${index}-tint-${step}`] = { d: tint };
    });
    // A flat map has no skyline: the outline comes with the height.
    frame[`mountain-${index}-ridge`] = { d: ridge, ...shown(Math.min(1, lift * 1.6)) };
    frame[`mountain-${index}-strong`] = { d: strong };
    frame[`mountain-${index}-fine`] = { d: fine };
  });
  houses.forEach(({ at: [planX, planY] }, index) => {
    // The houses are a mark on the map first and then grow, one after the other.
    const raised = raiseHouse(index, mix(0.05, 1, span(progress, HERO_TIMING.builds[0] + (index % 4) * 0.012, HERO_TIMING.builds[1] + (index % 4) * 0.012)));
    frame[`house-${index}`] = { transform: place(planX, planY * tall) };
    frame[`house-${index}-left`] = { transform: raised.left };
    frame[`house-${index}-right`] = { transform: raised.right };
    frame[`house-${index}-roof`] = { transform: raised.roof };
  });
  trees.forEach((_, index) => {
    frame[`tree-${index}`] = { transform: treeTransform(index, tall, mix(0.3, 1, during(progress, HERO_TIMING.builds))) };
  });
  return frame;
}
