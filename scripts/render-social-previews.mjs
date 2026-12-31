#!/usr/bin/env node
// Draws the three link previews in assets/social (see src/seo/socialPreview.ts).
//
//   node scripts/render-social-previews.mjs [folder for the vector files]
//
// The scene is the end of the hero's story, seen from close by: the bridge, the
// mountains and the trees are the hero's own drawings (hero.valley.ts), set in
// a view that still reads at 300 pixels and in a square crop. Everything that
// matters stands between x 285 and 915. The text comes from hero.copy.ts.
//
// It needs the installed Chrome and no package. Chrome only paints the SVG;
// the picture is then cropped and packed here, without an alpha channel.
// Another version of Chrome may smooth edges differently: look at the result
// and give a changed picture a new version in its file name. The media check
// (check-published-media.mjs) knows the three files by their contents.

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { deflateSync, inflateSync } from "node:zlib";
import { personName } from "../src/data/person.ts";
import { contourLines } from "../src/geometry/contours.ts";
import { heroCopy } from "../src/sections/Hero/hero.copy.ts";
import { BRIDGE, PLAN_FLAT, deckHeight, drawMountains, drawValley } from "../src/sections/Hero/hero.valley.ts";
import { socialPreview, socialPreviewFiles } from "../src/seo/socialPreview.ts";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const { width: WIDTH, height: HEIGHT } = socialPreview;

const tenth = (value) => Math.round(value * 10) / 10;
const pathOf = (points, closed = false) => points.map(([x, y], index) => `${index ? "L" : "M"}${tenth(x)} ${tenth(y)}`).join("") + (closed ? "Z" : "");

/** A smooth curve through points of any dimension (Catmull-Rom). */
function curve(points, steps) {
  const last = points.length - 1;
  const result = [];
  for (let index = 0; index < last; index += 1) {
    const [a, b, c, d] = [points[Math.max(0, index - 1)], points[index], points[index + 1], points[Math.min(last, index + 2)]];
    for (let step = 0; step < steps; step += 1) {
      const t = step / steps;
      result.push(b.map((_, axis) => (
        b[axis] + 0.5 * t * (c[axis] - a[axis] + t * (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis] + t * (3 * (b[axis] - c[axis]) + d[axis] - a[axis])))
      )));
    }
  }
  return [...result, points[last]];
}

// --- The scene --------------------------------------------------------------

const valley = drawValley();
const [highMountain, broadMountain] = drawMountains(PLAN_FLAT, 1);

/** The bridge stands in the middle of the picture, its near side on y 508, 3.3 times as large as in the hero. */
const bridge = { scale: 3.3, x: WIDTH / 2, y: 508 - BRIDGE.front * PLAN_FLAT * 3.3 };
const bridgePlace = `translate(${bridge.x} ${tenth(bridge.y)}) scale(${bridge.scale})`;
const bridgeEnd = BRIDGE.half * bridge.scale;
const roadLevel = bridge.y + BRIDGE.middle * PLAN_FLAT * bridge.scale;

/** Middle of the river and half its width, from the far end of the valley to the lower edge of the picture. */
const river = curve([
  [652, 240, 9], [606, 268, 16], [572, 300, 26], [584, 340, 38], [612, 384, 49], [616, 430, 57], [604, 476, 64], [592, 524, 74], [584, 580, 90], [586, 670, 118],
], 20);
const bank = (side) => river.map(([x, y, half], index) => {
  const [ax, ay] = river[Math.max(0, index - 1)];
  const [bx, by] = river[Math.min(river.length - 1, index + 1)];
  const length = Math.hypot(bx - ax, by - ay);
  return [x + ((by - ay) / length) * half * side, y - ((bx - ax) / length) * half * side * 0.4];
});
const banks = [bank(-1), bank(1)];
const water = pathOf([...banks[0], ...banks[1].toReversed()], true);
const waves = [[580, 306, 7], [600, 346, 9], [624, 392, 10], [560, 548, 15], [626, 562, 14], [536, 600, 18], [612, 610, 17], [646, 590, 12]]
  .map(([x, y, length]) => `M${x - length} ${y}q${length / 2} ${tenth(length * -0.4)} ${length} 0t${length} 0`).join("");

/** The road comes in from both edges and meets the bridge level. */
const roads = [
  curve([[-30, 410], [66, 416], [146, 440], [214, 474], [282, 494], [338, roadLevel + 3], [bridge.x - bridgeEnd, roadLevel]], 14),
  curve([[bridge.x + bridgeEnd, roadLevel], [862, roadLevel + 3], [918, 493], [986, 470], [1056, 432], [1134, 408], [1230, 402]], 14),
];
const deck = Array.from({ length: 61 }, (_, index) => ((index - 30) / 30) * BRIDGE.half).map((x) => [bridge.x + x * bridge.scale, roadLevel - deckHeight(x) * bridge.scale]);
const route = pathOf([...roads[0], ...deck.slice(1, -1), ...roads[1]]);

/** Contour lines of the plain: it rises from the river to both sides. */
function plain() {
  const step = 12;
  const middle = (y) => river.reduce((near, point) => (Math.abs(point[1] - y) < Math.abs(near[1] - y) ? point : near))[0];
  const heights = Array.from({ length: 40 }, (_, row) => {
    const y = 220 + row * step;
    const riverX = middle(y);
    return Array.from({ length: 104 }, (__, column) => {
      const x = -20 + column * step;
      return Math.abs(x - riverX) / (62 + (y - 220) * 0.19) + 0.5 * Math.sin(x * 0.0105 + 0.8) * Math.cos(y * 0.014) + 0.3 * Math.sin((x + 1.7 * y) * 0.013);
    });
  });
  return [1.6, 2.4, 3.3, 4.3, 5.4, 6.6].flatMap((level) => contourLines(heights, level))
    .filter((line) => line.length > 12)
    .map((line) => pathOf(line.map(([column, row]) => [-20 + column * step, 220 + row * step]))).join("");
}

// Both end outside the square crop, so no piece of them is left at its edges.
const mountain = ({ body, tints, fine, strong, ridge }, x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})">`
  + `<path d="${body}" fill="url(#rock)"/>${tints.map((tint) => `<path d="${tint}" class="tint"/>`).join("")}<path d="${fine}" class="fine"/><path d="${strong}" class="strong"/><path d="${ridge}" class="ridge"/></g>`;

const trees = [
  [398, 402, 1.5], [800, 400, 1.5], [214, 408, 1.6], [350, 426, 1.7], [846, 426, 1.7], [958, 414, 1.6], [262, 436, 1.8], [1098, 512, 2.4], [58, 508, 2.4], [152, 536, 2.6],
  [1026, 544, 2.6], [838, 576, 2.6], [372, 576, 2.6], [944, 586, 2.8], [250, 590, 2.8], [90, 606, 3], [1130, 600, 3],
].map(([x, y, size]) => `<path transform="translate(${x} ${y}) scale(${size})" d="${valley.tree}" class="tree"/>`).join("");

const styles = `
  @font-face { font-family: Geologica; src: url("${pathToFileURL(join(root, "assets/fonts/geologica-latin-wght-normal.woff2"))}"); font-weight: 100 900 }
  @font-face { font-family: Manrope; src: url("${pathToFileURL(join(root, "assets/fonts/manrope-latin-wght-normal.woff2"))}"); font-weight: 200 800 }
  path { stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke }
  .plain { stroke: #7fa9b3; stroke-width: 1.2; opacity: .26 }
  .bank { stroke: #5fb2c5; stroke-width: 3 }
  .wave { stroke: #86c8da; stroke-width: 2; opacity: .75 }
  .tint { fill: rgb(152 207 218 / .09) }
  .fine { stroke: #74a5af; stroke-width: 1.2; opacity: .8 }
  .strong { stroke: #a6cdd5; stroke-width: 1.8 }
  .ridge { stroke: #c3dde2; stroke-width: 2.4 }
  .tree { fill: #23494a; stroke: #74a89e; stroke-width: 1.8 }
  .casing { stroke: #54747f; stroke-width: 32 }
  .road { stroke: #121f26; stroke-width: 27 }
  .deck { fill: #1c323b; stroke: #86b0bb; stroke-width: 2.4 }
  .side { fill: #2a4c58; stroke: #a4ccd5; stroke-width: 3 }
  .arch { stroke: #cbe4e8; stroke-width: 4 }
  .rail { stroke: #c2dde3; stroke-width: 3 }
  .light { stroke: #5cd6f7; stroke-width: 26; opacity: .13 }
  .under { stroke: #08202a; stroke-width: 19 }
  .route { stroke: #5cd6f7; stroke-width: 11 }
  .name { font: 480 88px Geologica; letter-spacing: .03em; fill: #f2f4f3; text-anchor: middle }
  .role { font-family: Manrope; font-weight: 600; letter-spacing: -.01em; fill: #c4cbce; text-anchor: middle }`;

/** Size of the role's line: the three languages end up about as wide as the name. */
const roleSizes = { en: 31, de: 31, it: 28.5 };

function drawPreview(locale) {
  const [first, last] = personName.toUpperCase().split(" ");
  const role = heroCopy[locale].role.replaceAll("&", "&amp;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" fill="none">
<style>${styles}
</style>
<defs>
  <radialGradient id="air" cx=".5" cy=".6" r=".62"><stop stop-color="#16262d"/><stop offset=".55" stop-color="#0f161a"/><stop offset="1" stop-color="#0b0d0f"/></radialGradient>
  <linearGradient id="ground" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="236" y2="600"><stop stop-color="#12242b" stop-opacity="0"/><stop offset=".3" stop-color="#12242b" stop-opacity=".9"/><stop offset="1" stop-color="#0f1f26"/></linearGradient>
  <linearGradient id="rock" x1=".25" y1="0" x2=".7" y2="1"><stop stop-color="#4a7f8b"/><stop offset=".45" stop-color="#28505b"/><stop offset="1" stop-color="#152c34"/></linearGradient>
  <linearGradient id="distance" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="240" y2="400"><stop stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>
  <linearGradient id="shade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="508" y2="586"><stop stop-color="#06141b" stop-opacity=".7"/><stop offset="1" stop-color="#06141b" stop-opacity="0"/></linearGradient>
  <mask id="fade"><rect x="-40" y="200" width="1280" height="460" fill="url(#distance)"/></mask>
  <clipPath id="water"><path d="${water}"/></clipPath>
</defs>
<rect width="${WIDTH}" height="${HEIGHT}" fill="#0b0d0f"/>
<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#air)"/>
<rect y="236" width="${WIDTH}" height="400" fill="url(#ground)"/>
<g mask="url(#fade)">
  <path d="${plain()}" class="plain"/>
  <path d="${water}" fill="#154559"/>
  <g clip-path="url(#water)"><path d="${waves}" class="wave"/><rect x="480" y="470" width="240" height="120" fill="url(#shade)"/></g>
  <path d="${banks.map((points) => pathOf(points)).join("")}" class="bank"/>
</g>
${mountain(highMountain, 348, 412, 1.58)}
${mountain(broadMountain, 882, 418, 1.53)}
<path d="${roads.map((points) => pathOf(points)).join("")}" class="casing"/>
<path d="${roads.map((points) => pathOf(points)).join("")}" class="road"/>
${trees}
<g transform="${bridgePlace}"><path d="${valley.bridge.backRail}${valley.bridge.backPosts}" class="rail"/><path d="${valley.bridge.deck}" class="deck"/><path d="${valley.bridge.side}" class="side"/><path d="${valley.bridge.arch}" class="arch"/></g>
<path d="${route}" class="light"/><path d="${route}" class="under"/><path d="${route}" class="route"/>
<g transform="${bridgePlace}"><path d="${valley.bridge.frontRail}${valley.bridge.frontPosts}" class="rail"/></g>
<text x="${WIDTH / 2 + 1}" y="124" class="name">${first}</text>
<text x="${WIDTH / 2 + 1}" y="207" class="name">${last}</text>
<text x="${WIDTH / 2}" y="256" class="role" font-size="${roleSizes[locale]}">${role}</text>
</svg>
`;
}

// --- The picture file -------------------------------------------------------

/** Rows of red, green and blue from a PNG as Chrome writes it: 8 bits, not interlaced, with or without alpha. */
function decode(png) {
  let [offset, width, channels] = [8, 0, 0];
  const data = [];
  while (offset < png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.toString("latin1", offset + 4, offset + 8);
    const body = png.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      width = body.readUInt32BE(0);
      channels = { 2: 3, 6: 4 }[body[9]];
      if (body[8] !== 8 || !channels || body[12] !== 0) throw new Error("Chrome wrote an unexpected kind of PNG.");
    } else if (type === "IDAT") data.push(body);
    offset += length + 12;
  }
  const raw = inflateSync(Buffer.concat(data));
  const stride = width * channels;
  let before = Buffer.alloc(stride);
  const rows = [];
  for (let start = 0; start < raw.length; start += stride + 1) {
    const row = Buffer.from(raw.subarray(start + 1, start + 1 + stride));
    for (let index = 0; index < stride; index += 1) {
      const [left, up, corner] = [index >= channels ? row[index - channels] : 0, before[index], index >= channels ? before[index - channels] : 0];
      row[index] += predict(raw[start], left, up, corner);
    }
    before = row;
    rows.push(channels === 3 ? row : Buffer.from(row.filter((_, index) => index % 4 !== 3)));
  }
  return { width, rows };
}

/** The value a PNG filter expects from the neighbours of a byte. */
function predict(filter, left, up, corner) {
  if (filter === 1) return left;
  if (filter === 2) return up;
  if (filter === 3) return (left + up) >> 1;
  if (filter !== 4) return 0;
  const [a, b, c] = [Math.abs(up - corner), Math.abs(left - corner), Math.abs(left + up - 2 * corner)];
  return a <= b && a <= c ? left : b <= c ? up : corner;
}

const crcTable = Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
  return value >>> 0;
});
function chunk(type, body) {
  const content = Buffer.concat([Buffer.from(type, "latin1"), body]);
  const result = Buffer.alloc(content.length + 8);
  result.writeUInt32BE(body.length, 0);
  content.copy(result, 4);
  result.writeUInt32BE((content.reduce((crc, byte) => crcTable[(crc ^ byte) & 255] ^ (crc >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0, content.length + 4);
  return result;
}

/** An opaque PNG without any extra information. Every row takes the filter that leaves the smallest values. */
function encode(rows, width) {
  let before = Buffer.alloc(width * 3);
  const filtered = rows.map((row) => {
    const options = [0, 1, 2, 3, 4].map((filter) => {
      const line = Buffer.alloc(row.length + 1);
      line[0] = filter;
      let cost = 0;
      for (let index = 0; index < row.length; index += 1) {
        const value = (row[index] - predict(filter, index >= 3 ? row[index - 3] : 0, before[index], index >= 3 ? before[index - 3] : 0)) & 255;
        line[index + 1] = value;
        cost += value < 128 ? value : 256 - value;
      }
      return { line, cost };
    });
    before = row;
    return options.reduce((best, option) => (option.cost < best.cost ? option : best)).line;
  });
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(rows.length, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("IDAT", deflateSync(Buffer.concat(filtered), { level: 9, memLevel: 9 })), chunk("IEND", Buffer.alloc(0)),
  ]);
}

const work = mkdtempSync(join(tmpdir(), "social-previews-"));
try {
  const vectors = process.argv[2];
  if (vectors) mkdirSync(vectors, { recursive: true });
  for (const [locale, file] of Object.entries(socialPreviewFiles)) {
    const svg = drawPreview(locale);
    if (vectors) writeFileSync(join(vectors, `social-preview-${locale}.svg`), svg);
    writeFileSync(join(work, "page.html"), `<!doctype html><meta charset="utf-8"><style>html, body { margin: 0; background: #0b0d0f } svg { display: block }</style>${svg}`);
    const shot = join(work, `${locale}.png`);
    // The window is taller than the picture: Chrome keeps some of its height for itself.
    const run = spawnSync(chrome, [
      "--headless=new", "--hide-scrollbars", "--force-device-scale-factor=1", "--force-color-profile=srgb", "--virtual-time-budget=3000", "--no-first-run",
      `--user-data-dir=${join(work, "profile")}`, `--window-size=${WIDTH},${HEIGHT + 200}`, `--screenshot=${shot}`, pathToFileURL(join(work, "page.html")).href,
    ], { encoding: "utf8", timeout: 60_000 });
    if (run.error) throw run.error;
    const { width, rows } = decode(readFileSync(shot));
    if (width !== WIDTH || rows.length < HEIGHT) throw new Error(`Chrome painted ${width} × ${rows.length} pixels.`);
    const picture = encode(rows.slice(0, HEIGHT), width);
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), picture);
    console.log(`${file}: ${WIDTH} × ${HEIGHT}, ${picture.length.toLocaleString("en")} bytes`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
