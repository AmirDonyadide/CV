import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { newTabLabels, skipLabels } from "../components/a11y/a11y.copy.ts";
import { dividerAfterKey } from "../scenes/dividerKeys.ts";
import { ndviModel } from "../scenes/additional/ndvi.model.ts";
import { sceneUiCopy } from "../scenes/scenes.titles.ts";
import { heroCopy } from "../sections/Hero/hero.copy.ts";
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

/** The declarations of the first rule with this selector. */
const rule = (css: string, selector: string) => {
  const start = css.indexOf(`${selector} {`);
  assert.ok(start >= 0, `no rule for ${selector}`);
  return css.slice(start, css.indexOf("}", start));
};
const globalStyles = read("styles/global.css");
const [screen, print] = globalStyles.split("@media print");
const themes = { dark: screen.slice(screen.indexOf("color-scheme: dark;"), screen.indexOf(':root[data-theme="light"]')), light: rule(screen, ':root[data-theme="light"]') };
/** The colours a rule gives a name. */
const defined = (css: string) => Array.from(css.matchAll(/(--[\w-]+)["']?\s*:/g), ([, name]) => name);
/** A wash of one colour over another, as the marked rows have it. */
const wash = (over: string, ground: string, share: number) => `#${[1, 3, 5].map((at) => {
  const [top, below] = [over, ground].map((hex) => Number.parseInt(hex.slice(at, at + 2), 16));
  return Math.round(below + (top - below) * share).toString(16).padStart(2, "0");
}).join("")}`;

test("every text colour is readable on its ground, in both themes and on paper", () => {
  assert.ok(print, "global.css has no print colours");
  for (const name of defined(themes.dark).filter((item) => !item.endsWith("-rgb"))) assert.ok(print.includes(`${name}:`), `${name} has no colour on paper`);
  for (const [name, part] of [...Object.entries(themes), ["print", print]]) {
    const ground = token(part, "ground");
    for (const colour of ["ink", "ink-2", "ink-3", "ink-4", "muted", "faded", "accent", "accent-faded"]) {
      assert.ok(contrast(token(part, colour), ground) >= 4.5, `${name}: --${colour} has ${contrast(token(part, colour), ground).toFixed(2)}`);
    }
    if (name === "print") continue;
    for (const colour of ["target", "result"]) assert.ok(contrast(token(part, colour), ground) >= 4.5, `${name}: --${colour}`);
    // On the wash of a marked row, and the edges of what can be pressed.
    for (const colour of ["ink", "muted", "accent"]) assert.ok(contrast(token(part, colour), wash(token(part, "accent"), ground, 0.1)) >= 4.5, `${name}: --${colour} on a wash`);
    for (const colour of ["control", "control-quiet", "focus"]) assert.ok(contrast(token(part, colour), ground) >= 3, `${name}: --${colour}`);
  }
});

test("the marks of the drawings and of the route keep their contrast in both themes", () => {
  const scene = read("scenes/Scene.module.css");
  const journey = `\n${read("sections/Journey/Journey.module.css")}`;
  for (const [theme, part] of Object.entries(themes)) {
    const light = theme === "light";
    const [marks, route] = [rule(scene, light ? ':global([data-theme="light"]) .scene' : "\n.scene"), rule(journey, light ? ':global([data-theme="light"]) .section' : "\n.section")];
    const ground = token(part, "ground");
    for (const colour of ["line", "mark", "mark-quiet"]) assert.ok(contrast(token(marks, colour), ground) >= 3, `${theme}: --${colour}`);
    for (const body of ["body", "box", "card"]) assert.ok(contrast(token(marks, "stroke"), token(marks, body)) >= 4.5, `${theme}: --stroke on --${body}`);
    assert.ok(contrast(token(route, "route-base"), ground) >= 3, `${theme}: the way that is not travelled yet`);
    assert.ok(contrast(token(part, "accent"), ground) > 1.5 * contrast(token(route, "route-base"), ground), `${theme}: the travelled part leads`);
    // Both themes name the same colours.
    assert.deepEqual(new Set(defined(marks)), new Set(defined(rule(scene, "\n.scene"))));
  }
});

test("a colour stands only where it is given a name, so no part of a page keeps the other theme", () => {
  // The canvas and the browser's bar cannot read the stylesheet: their colours stand here, one for each theme.
  const palettes = ["valley.paint.ts", "theme.ts"];
  for (const name of names.filter((item) => /\.(?:css|tsx?)$/.test(item) && !item.endsWith(".test.ts") && !palettes.some((palette) => item.endsWith(palette)))) {
    for (const [line] of read(name).matchAll(/^.*(?:#(?:[0-9a-f]{3}){1,2}\b|rgba?\(\d).*$/gim)) {
      assert.match(line, /^\s*--[\w-]+:|background: #fff;|href=|^\s*(?:\/\/|\*|\/\*)/, `${name}: ${line.trim()}`);
    }
  }
});

test("a named colour or size is used only where it has a value", () => {
  // What the components and the drawings' models set themselves.
  const code = names.filter((name) => /\.tsx?$/.test(name) && !name.endsWith(".test.ts")).map(read);
  const set = new Set([...defined(globalStyles), ...code.flatMap((text) => Array.from(text.matchAll(/["'`](--[\w-]+)["'`]/g), ([, name]) => name))]);
  const ofScenes = new Set(["scenes/Scene.module.css", "scenes/Panel.module.css"].flatMap((name) => defined(read(name))));
  for (const name of names.filter((item) => item.endsWith(".module.css"))) {
    const css = read(name);
    const own = new Set(defined(css));
    // One with a fallback may be missing: it is painted by a script.
    for (const [, used] of css.matchAll(/var\((--[\w-]+)\)/g)) {
      assert.ok(set.has(used) || own.has(used) || (name.replaceAll("\\", "/").startsWith("scenes/") && ofScenes.has(used)), `${name} uses ${used}, which nothing sets there`);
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
    for (const copy of [heroCopy[locale], quickCvCopy[locale]]) assert.match(copy.homeLabel, /^Amir /, locale);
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
  for (const page of ["Hero/HeroStory", "ProjectCaseStudy/ProjectCaseStudy", "Projects/ProjectsPage", "QuickCV/QuickCV", "NotFound/NotFound"]) {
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
