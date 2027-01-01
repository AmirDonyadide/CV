import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { MOON, SUN } from "./themeGlyphs.ts";
import { THEME_GROUND, THEME_KEY, createThemeStore, themeFor, type Theme } from "./theme.ts";

const indexHtml = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const globalStyles = readFileSync(new URL("../styles/global.css", import.meta.url), "utf8");

/** The value of a colour in one part of the stylesheet. */
const value = (part: string, name: string) => new RegExp(`--${name}: (#[0-9a-f]{6});`).exec(part)?.[1];

/** A browser with a memory and a system preference, both of which a test can change or take away. */
function world({ kept = null as string | null, light = false, blocked = false } = {}) {
  const state = { kept, light, blocked, shown: [] as Theme[] };
  const guard = () => {
    if (state.blocked) throw new Error("SecurityError");
  };
  const store = createThemeStore({
    read: () => (guard(), state.kept),
    write: (theme) => (guard(), void (state.kept = theme)),
    prefersLight: () => state.light,
    show: (theme) => state.shown.push(theme),
  });
  return { state, store };
}

test("a choice comes first, then the system, then dark", () => {
  assert.deepEqual([themeFor(null, true), themeFor(null, false), themeFor("dark", true), themeFor("light", false), themeFor("sepia", false)], ["light", "dark", "dark", "light", "dark"]);
});

test("the system is followed until the visitor chooses, and not after that", () => {
  const { state, store } = world();
  let told = 0;
  const leave = store.subscribe(() => (told += 1));
  state.light = true;
  store.look();
  assert.equal(store.current(), "light");
  store.choose("dark");
  assert.equal(state.kept, "dark");
  state.light = false;
  store.look();
  state.light = true;
  store.look();
  assert.equal(store.current(), "dark");
  assert.deepEqual(state.shown, ["light", "dark"], "the page is only painted when the theme changes");
  assert.equal(told, 2);
  leave();
  store.choose("light");
  assert.equal(told, 2);
});

test("a page that comes back, or another tab, brings the theme that was chosen last", () => {
  const { state, store } = world({ kept: "dark", light: true });
  assert.equal(store.current(), "dark");
  state.kept = "light";
  store.look();
  assert.equal(store.current(), "light");
});

test("where the browser keeps nothing, a choice holds for the page that is open", () => {
  const { state, store } = world({ blocked: true, light: true });
  assert.equal(store.current(), "light");
  store.choose("dark");
  store.look();
  assert.equal(store.current(), "dark");
  assert.equal(state.kept, null);
});

test("the page is printed in light, and has its theme back afterwards", () => {
  for (const kept of ["dark", "light", null]) {
    const { state, store } = world({ kept });
    const before = store.current();
    store.print(true);
    assert.equal(store.current(), "light");
    store.look();
    assert.equal(store.current(), "light", "a change of the system in the meantime waits");
    store.print(false);
    assert.equal(store.current(), before);
    assert.equal(state.kept, kept, "nothing is kept of it");
  }
});

test("the script in the page sets the same theme before the first paint", () => {
  const script = Array.from(indexHtml.matchAll(/<script>([\s\S]*?)<\/script>/g), ([, code]) => code).find((code) => code.includes("dataset.theme"));
  assert.ok(script);
  assert.ok(indexHtml.indexOf('name="theme-color"') < indexHtml.indexOf(script) && indexHtml.indexOf(script) < indexHtml.indexOf("<style>"), "it runs before any style is read, and finds the colours of the browser's bar");
  assert.ok(script.includes(`getItem("${THEME_KEY}")`));
  const run = (kept: string | null, light: boolean, blocked = false) => {
    const root = { dataset: {} as Record<string, string>, classList: { add() {}, contains: () => false }, lang: "en" };
    const metas = [{ content: "" }, { content: "" }];
    const window = {
      location: { pathname: "/cv/", origin: "", hash: "" },
      get localStorage() {
        if (blocked) throw new Error("SecurityError");
        return { getItem: () => kept };
      },
      matchMedia: (query: string) => ({ matches: query.includes("light") && light }),
      addEventListener() {},
    };
    runInNewContext(script, { window, document: { documentElement: root, querySelectorAll: () => metas }, HTMLScriptElement: { prototype: {} }, navigator: {} });
    assert.ok(metas.every(({ content }) => content === THEME_GROUND[root.dataset.theme as Theme]));
    return root.dataset.theme;
  };
  for (const kept of [null, "light", "dark", "sepia"]) for (const light of [true, false]) assert.equal(run(kept, light), themeFor(kept, light));
  assert.deepEqual([run("dark", true, true), run("light", false, true)], ["light", "dark"], "a blocked memory leaves the system");
});

test("the browser's bar, the first screen and the page without scripts have the colours of the themes", () => {
  const [dark, rest] = [globalStyles.slice(0, globalStyles.indexOf(':root[data-theme="light"]')), globalStyles.slice(globalStyles.indexOf(':root[data-theme="light"]'))];
  const light = rest.slice(0, rest.indexOf("}"));
  assert.deepEqual([value(dark, "ground"), value(light, "ground")], [THEME_GROUND.dark, THEME_GROUND.light]);
  for (const theme of ["dark", "light"] as const) assert.ok(indexHtml.includes(`<meta name="theme-color" content="${THEME_GROUND[theme]}" media="(prefers-color-scheme: ${theme})" />`));
  // The page without scripts follows the system with the same light colours.
  const plain = rest.slice(rest.indexOf(":root:not([data-theme])"));
  const named = Array.from(plain.slice(0, plain.indexOf("}")).matchAll(/--([\w-]+): (#[0-9a-f]{6});/g));
  assert.ok(named.length >= 8);
  for (const [, name, colour] of named) assert.equal(colour, value(light, name), name);
  const styles = Array.from(indexHtml.matchAll(/<style>([\s\S]*?)<\/style>/g), ([, css]) => css).join("");
  for (const [, name] of styles.slice(0, styles.indexOf("#hero-prepaint")).matchAll(/var\(--([\w-]+)\)/g)) assert.ok(value(plain, name), `--${name} has no light colour without scripts`);
  // The switch is drawn before the app has started, with the same two glyphs.
  assert.ok(indexHtml.includes(`<path d="${SUN}" />`) && indexHtml.includes(`<path d="${MOON}" />`));
});
