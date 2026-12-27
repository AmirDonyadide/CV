import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { GLYPH_GRID, GLYPH_PADDING, glyphs, type Glyph } from "../components/icons/glyphs.ts";

// Every point a glyph's outline passes through or is pulled towards, as
// absolute coordinates, one list per subpath. Arc radii are skipped: an arc's
// end points are enough for the checks below.
function subpaths(d: string): [number, number][][] {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+/g) ?? [];
  const paths: [number, number][][] = [];
  let current: [number, number][] = [];
  let x = 0;
  let y = 0;
  let start: [number, number] = [0, 0];
  let command = "";
  let index = 0;
  const next = () => Number(tokens[index++]);
  const visit = (px: number, py: number) => current.push([px, py]);
  while (index < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[index])) command = tokens[index++];
    const relative = command === command.toLowerCase();
    const ox = relative ? x : 0;
    const oy = relative ? y : 0;
    switch (command.toLowerCase()) {
      case "m":
        if (current.length) paths.push(current);
        current = [];
        x = ox + next();
        y = oy + next();
        start = [x, y];
        visit(x, y);
        command = relative ? "l" : "L";
        break;
      case "l":
        x = ox + next();
        y = oy + next();
        visit(x, y);
        break;
      case "h":
        x = ox + next();
        visit(x, y);
        break;
      case "v":
        y = oy + next();
        visit(x, y);
        break;
      case "c": {
        const values = [next(), next(), next(), next(), next(), next()];
        visit(ox + values[0], oy + values[1]);
        visit(ox + values[2], oy + values[3]);
        x = ox + values[4];
        y = oy + values[5];
        visit(x, y);
        break;
      }
      case "s": {
        const values = [next(), next(), next(), next()];
        visit(ox + values[0], oy + values[1]);
        x = ox + values[2];
        y = oy + values[3];
        visit(x, y);
        break;
      }
      case "a":
        index += 5;
        x = ox + next();
        y = oy + next();
        visit(x, y);
        break;
      case "z":
        [x, y] = start;
        break;
      default:
        throw new Error(`Unsupported path command "${command}"`);
    }
  }
  if (current.length) paths.push(current);
  return paths;
}

const extent = (points: [number, number][]) => ({
  width: Math.max(...points.map(([px]) => px)) - Math.min(...points.map(([px]) => px)),
  height: Math.max(...points.map(([, py]) => py)) - Math.min(...points.map(([, py]) => py)),
});
const entries = Object.entries(glyphs) as [string, Glyph][];
const round = (value: number) => Math.round(value * 100) / 100;

test("every glyph stays inside the grid's live area", () => {
  const low = GLYPH_PADDING;
  const high = GLYPH_GRID - GLYPH_PADDING;
  for (const [name, glyph] of entries) {
    assert.ok(glyph.d.length > 0, `${name} has no outline`);
    for (const [px, py] of subpaths(glyph.d).flat()) {
      assert.ok(px >= low && px <= high && py >= low && py <= high, `${name}: point ${px},${py} leaves ${low}..${high}`);
    }
    for (const [cx, cy, r] of [...(glyph.rings ?? []), ...(glyph.dots ?? [])]) {
      assert.ok(cx - r >= low && cx + r <= high && cy - r >= low && cy + r <= high, `${name}: circle at ${cx},${cy} leaves ${low}..${high}`);
    }
  }
});

test("the three straight arrows share one head and one shaft", () => {
  const head = (name: keyof typeof glyphs) => extent(subpaths(glyphs[name].d)[1]);
  const shaft = (name: keyof typeof glyphs) => extent(subpaths(glyphs[name].d)[0]);
  // 5.5 units deep, 9 across; the shaft is 17 units, except where a baseline follows it.
  assert.deepEqual(head("arrow-right"), { width: 5.5, height: 9 });
  assert.deepEqual(head("arrow-down"), { width: 9, height: 5.5 });
  assert.deepEqual(head("download"), { width: 9, height: 5.5 });
  assert.equal(shaft("arrow-right").width, 17);
  assert.equal(shaft("arrow-down").height, 17);
  // The download arrow lands above its baseline instead of touching it.
  const [, downloadHead, baseline] = subpaths(glyphs.download.d);
  assert.ok(Math.max(...downloadHead.map(([, py]) => py)) + 4 <= baseline[0][1]);
});

test("arrows that end a row of text line up on the right", () => {
  // Their ink ends within one unit of x = 20, so a right-aligned column of them reads as flush.
  for (const name of ["arrow-right", "arrow-up-right", "download"] as const) {
    const right = Math.max(...subpaths(glyphs[name].d).flat().map(([px]) => px));
    assert.ok(Math.abs(right - 20) <= 1, `${name} ends at ${right}`);
  }
});

test("arrows that mean different things do not share an outline", () => {
  const outlines = ["arrow-right", "arrow-up-right", "arrow-down", "download", "chevron-down"].map(
    (name) => glyphs[name as keyof typeof glyphs].d,
  );
  assert.equal(new Set(outlines).size, outlines.length);
});

test("glyphs are centred on the grid to within one unit", () => {
  // Asymmetric subjects (an overlay, a pipeline) are placed by eye; these are the symmetric ones.
  for (const name of ["arrow-right", "arrow-down", "chevron-down", "menu", "close", "cartography", "code", "machine-learning"] as const) {
    const glyph: Glyph = glyphs[name];
    const points = [
      ...subpaths(glyph.d).flat(),
      ...(glyph.rings ?? []).flatMap(([cx, cy, r]): [number, number][] => [[cx - r, cy - r], [cx + r, cy + r]]),
    ];
    const xs = points.map(([px]) => px);
    const ys = points.map(([, py]) => py);
    const centre = [round((Math.min(...xs) + Math.max(...xs)) / 2), round((Math.min(...ys) + Math.max(...ys)) / 2)];
    assert.ok(Math.abs(centre[0] - GLYPH_GRID / 2) <= 1 && Math.abs(centre[1] - GLYPH_GRID / 2) <= 1, `${name} is centred on ${centre}`);
  }
});

test("the first-paint markup draws the same glyphs the mounted buttons do", () => {
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  const mirrored = [...html.matchAll(/data-prepaint-icon="([^"]+)"><path d="([^"]+)"/g)];
  assert.deepEqual(mirrored.map(([, name]) => name), ["arrow-right", "download"]);
  for (const [, name, d] of mirrored) assert.equal(d, glyphs[name as keyof typeof glyphs].d, `${name} differs in index.html`);
  assert.ok(html.includes('viewBox="0 0 24 24" data-prepaint-icon'), "the mirrored glyphs use the 24-unit grid");
  assert.ok(!/<b>[→↓]<\/b>/.test(html), "no Unicode arrows are left in the first-paint markup");
});
