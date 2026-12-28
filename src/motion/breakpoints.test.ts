import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

const source = new URL("../", import.meta.url);
const files = [
  new URL("../../index.html", import.meta.url),
  ...readdirSync(source, { recursive: true, encoding: "utf8" })
    .filter((name) => /\.(css|ts|tsx)$/.test(name) && !name.endsWith(".test.ts"))
    .map((name) => new URL(name.replaceAll("\\", "/"), source)),
];

/** Every condition on the window's width or height, with the file it is in: `(min-width: 68.75em)`, `(width < 68.75em)`. */
const conditions = files.flatMap((file) => {
  // A container query asks for the width of a block, which has no other layout beside it.
  const text = readFileSync(file, "utf8").replace(/@container[^{]*/g, "");
  return Array.from(text.matchAll(/\((?:(min|max)-)?(width|height)\s*[:<>]=?\s*([\d.]+)(px|em|rem)\)/g), ([whole, side, axis, value, unit]) => ({
    file: file.pathname.split("/").pop(), whole, side, axis, value: Number(value), unit,
  }));
});

test("breakpoints follow the text size set in the browser", () => {
  assert.ok(conditions.length > 50, `found only ${conditions.length}`);
  // The columns are measured in rem. A breakpoint in px kept the wide layout under larger text, and the last column ran off the window.
  assert.deepEqual(conditions.filter(({ unit }) => unit === "px").map(({ file, whole }) => `${file} ${whole}`), []);
});

test("one layout begins where the other ends", () => {
  // (max-width: 1199px) beside (min-width: 1200px) leaves 1199.5 px to neither, and a timeline that finds no layout never
  // starts. So an upper limit lies 0.02 px below the next whole pixel. (width < 75em) would say it too, but not to older Safari.
  const wrong = conditions.filter(({ side, value }) => {
    const pixels = value * 16;
    return side === "max" ? Math.abs(pixels + 0.02 - Math.round(pixels + 0.02)) > 1e-6 : side !== "min" || !Number.isInteger(pixels);
  });
  assert.deepEqual(wrong.map(({ file, whole }) => `${file} ${whole}`), []);
});
