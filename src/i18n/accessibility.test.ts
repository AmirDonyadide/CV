import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { newTabLabels, skipLabels } from "../components/a11y/a11y.copy.ts";
import { dividerAfterKey } from "../scenes/dividerKeys.ts";
import { ndviModel } from "../scenes/additional/ndvi.model.ts";
import { sceneUiCopy } from "../scenes/scenes.titles.ts";
import { heroCopy } from "../sections/Hero/hero.copy.ts";
import { caseStudyUiCopy } from "../sections/ProjectCaseStudy/projectCaseStudy.copy.ts";
import { quickCvCopy } from "../sections/QuickCV/quickCv.copy.ts";
import { supportedLocales } from "./routing.ts";

const source = new URL("../", import.meta.url);
const read = (name: string) => readFileSync(new URL(name.replaceAll("\\", "/"), source), "utf8");
const names = readdirSync(source, { recursive: true, encoding: "utf8" });

const luminance = (hex: string) => {
  const digits = hex.length === 4 ? Array.from(hex.slice(1), (digit) => digit + digit) : [hex.slice(1, 3), hex.slice(3, 5), hex.slice(5, 7)];
  const [red, green, blue] = digits.map((pair) => {
    const value = Number.parseInt(pair, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};
const contrast = (a: string, b: string) => {
  const values = [luminance(a), luminance(b)];
  return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
};
/** The value of a colour token in one part of global.css. */
const token = (part: string, name: string) => {
  const value = new RegExp(`--${name}: (#[0-9a-f]+);`).exec(part)?.[1];
  assert.ok(value, `--${name} is not set`);
  return value;
};

test("every text colour is readable on its ground, on the screen and on paper", () => {
  const css = read("styles/global.css");
  const [screen, print] = css.split("@media print");
  assert.ok(print, "global.css has no print colours");
  for (const part of [screen, print]) {
    const grounds = [token(part, "graphite"), token(part, "graphite-raised")];
    for (const name of ["paper", "muted", "faded", "accent", "accent-faded"]) {
      const value = token(part, name);
      for (const ground of grounds) assert.ok(contrast(value, ground) >= 4.5, `--${name} ${value} on ${ground}: ${contrast(value, ground).toFixed(2)}`);
    }
  }
});

test("a legend that is not lit yet steps back in colour, not in opacity", () => {
  const models = names.filter((name) => name.endsWith(".model.ts"));
  assert.ok(models.length >= 13);
  let keys = 0;
  for (const name of models) {
    for (const [line] of read(name).matchAll(/^.*"key-[\w-]+":.*$/gm)) {
      keys += 1;
      assert.doesNotMatch(line, /opacity/, `${name}: ${line.trim()}`);
    }
  }
  assert.ok(keys > 15, `found only ${keys} legends`);
  assert.equal(ndviModel(0).formula.opacity, undefined);
});

test("a control is named with the words it shows", () => {
  for (const locale of supportedLocales) {
    // The mark in the header reads AMIR, and the step buttons read 01 to 04.
    for (const copy of [heroCopy[locale], caseStudyUiCopy[locale], quickCvCopy[locale]]) assert.match(copy.homeLabel, /^Amir /, locale);
    assert.match(sceneUiCopy[locale].stepOf("01", 4), /\b01\b/, locale);
  }
});

test("a divider that can be dragged can be moved with the keyboard as well", () => {
  const dragged = names.filter((name) => name.endsWith(".tsx") && read(name).includes("useDividerDrag("));
  assert.equal(dragged.length, 2);
  for (const name of dragged) {
    assert.match(read(name), /type="range"/, name);
    assert.match(read(name), /aria-valuetext=/, name);
    assert.match(read(name), /dividerAfterKey\(event\.key, event\.shiftKey, /, name);
  }
  assert.equal(dividerAfterKey("ArrowRight", false, 0.5), 0.54);
  assert.equal(dividerAfterKey("ArrowLeft", true, 0.5), 0.49);
  assert.equal(dividerAfterKey("PageDown", false, 0.5), 0.3);
  assert.deepEqual([dividerAfterKey("Home", false, 0.5), dividerAfterKey("End", false, 0.5)], [0, 1]);
  // Tab, letters and the rest keep their own meaning.
  assert.equal(dividerAfterKey("Tab", false, 0.5), undefined);
});

test("every page has a way past its header", () => {
  for (const page of ["Hero/HeroStory", "ProjectCaseStudy/ProjectCaseStudy", "QuickCV/QuickCV", "NotFound/NotFound"]) {
    assert.match(read(`sections/${page}.tsx`), /<SkipLink /, page);
  }
  assert.equal(new Set(Object.values(skipLabels)).size, supportedLocales.length);
});

test("a link that opens a new tab says so", () => {
  let links = 0;
  for (const name of names.filter((file) => file.endsWith(".tsx"))) {
    const text = read(name);
    const count = text.match(/_blank/g)?.length ?? 0;
    const notes = text.match(/<NewTabNote |newTabLabels\[/g)?.length ?? 0;
    assert.ok(notes >= count, `${name}: ${count} links, ${notes} notes`);
    links += count;
  }
  assert.ok(links >= 7, `found only ${links}`);
  assert.equal(new Set(Object.values(newTabLabels)).size, supportedLocales.length);
});
