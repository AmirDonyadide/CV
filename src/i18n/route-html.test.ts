import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { heroCopy } from "../sections/Hero/hero.copy.ts";
import { localizedRouteHtml } from "../seo/routeHtml.ts";
import { pageRoutes } from "../seo/seo.data.ts";
import { socialPreviewFiles } from "../seo/socialPreview.ts";
import { replaceParts } from "../seo/template.ts";
import { supportedLocales } from "./routing.ts";

/** The contents of all meta tags with a key. */
const values = (html: string, key: string) => Array.from(html.matchAll(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`, "g")), ([, value]) => value);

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
    'data-prepaint-language="de"', '<script id="structured-data"', '<link rel="canonical"', "<title>", 'property="og:url"', 'name="twitter:card"', 'name="robots"', '<html lang="en">', "</head>",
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

test("every page names the link preview of its language once, and a missing page names none", () => {
  for (const locale of supportedLocales) {
    for (const route of pageRoutes) {
      const html = localizedRouteHtml(template, route, locale);
      const url = `https://amirdonyadide.com/${socialPreviewFiles[locale]}`;
      const expected: Record<string, string> = {
        "og:image": url, "og:image:type": "image/png", "og:image:width": "1200", "og:image:height": "630", "twitter:card": "summary_large_image", "twitter:image": url,
      };
      for (const [key, value] of Object.entries(expected)) assert.deepEqual(values(html, key), [value], `${locale} ${route} ${key}`);
      const [alt] = values(html, "og:image:alt");
      assert.deepEqual(values(html, "twitter:image:alt"), [alt]);
      assert.ok(alt.startsWith(`Amir Donyadide, ${heroCopy[locale].role.replaceAll("&", "&amp;")}. `) && alt.length < 420);
    }
  }
  const missing = localizedRouteHtml(template, "/404", "en");
  assert.deepEqual([values(missing, "og:image"), values(missing, "twitter:image"), values(missing, "twitter:card")], [[], [], ["summary"]]);
});
