import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { localizedRouteHtml } from "../seo/routeHtml.ts";
import { replaceParts } from "../seo/template.ts";

const template = readFileSync(new URL("../../index.html", import.meta.url), "utf8");

test("a page is made from the template with nothing of the development page left", () => {
  const home = localizedRouteHtml(template, "/", "de", '    <link rel="modulepreload" href="/a.js" />\n');
  assert.equal(home.match(/id="hero-prepaint"/g)?.length, 1);
  assert.equal(home.match(/href="\/a\.js"/g)?.length, 1);
  assert.match(home, /<html lang="de">/);
  const others = [localizedRouteHtml(template, "/cv", "it"), localizedRouteHtml(template, "/404", "en")];
  for (const page of others) assert.doesNotMatch(page, /id="hero-prepaint"|\.hero-prepaint-identity/);
  for (const page of [home, ...others]) assert.doesNotMatch(page, /<!-- \/?(?:prepaint|development) -->|localizedPrepaint|<div id="root"><\/div>/);
});

test("a template that lost a part stops the build instead of going out wrong", () => {
  const parts = [
    '<div id="root"></div>', "<!-- development -->", "<!-- /development -->", "<!-- prepaint -->", "<!-- /prepaint -->", 'data-prepaint-key="tagline"',
    'data-prepaint-language="de"', '<script id="structured-data"', '<link rel="canonical"', "<title>", 'property="og:url"', 'name="robots"', '<html lang="en">', "</head>",
  ];
  for (const part of parts) {
    assert.ok(template.includes(part), part);
    assert.throws(() => localizedRouteHtml(template.replace(part, ""), "/", "de"), /index\.html should have/, `without ${part}`);
  }
  // A page that was made already is no template: making it again would write everything twice.
  assert.throws(() => localizedRouteHtml(localizedRouteHtml(template, "/", "de"), "/", "de"), /index\.html should have/);
});

test("a replacement keeps signs that mean something in a pattern", () => {
  assert.equal(replaceParts("<a>", /a/g, () => "$& $1"), "<$& $1>");
});
