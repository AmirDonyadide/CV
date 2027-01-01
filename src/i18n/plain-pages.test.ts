import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { contactDetails } from "../data/contact.ts";
import { cvHref } from "../data/cv.ts";
import { personName } from "../data/person.ts";
import { caseStudySlugs, projectIds } from "../data/projects.ts";
import { caseStudyChapters } from "../scenes/scenes.registry.ts";
import { sceneTitles, sceneUiCopy } from "../scenes/scenes.titles.ts";
import { heroCopy } from "../sections/Hero/hero.copy.ts";
import { caseStudyUiCopy, projectCaseStudies } from "../sections/ProjectCaseStudy/projectCaseStudy.copy.ts";
import { projectsCopy } from "../sections/Projects/projects.copy.ts";
import { localizedPrepaint, plainPage } from "../seo/plainPage.ts";
import { absoluteLocalizedUrl, isKnownPortfolioRoute, languageAlternates, pageRoutes, projectSlugFromRoute, siteOrigin } from "../seo/seo.data.ts";
import { recoveryCopy } from "../seo/recovery.copy.ts";
import { structuredDataForRoute } from "../seo/structuredData.ts";
import { localeFromPath, localizedPath, routePathFromLocalized, supportedLocales } from "./routing.ts";

const routes = ["/", "/cv", "/projects", "/projects/safe-geocoding", "/projects/forecast-sites", "/projects/nl2map", "/projects/se4g", "/projects/landslide"];
const pages = supportedLocales.flatMap((locale) => routes.map((route) => ({ locale, route, html: plainPage(locale, route) })));
const all = (html: string, pattern: RegExp) => Array.from(html.matchAll(pattern), ([, value]) => value);

test("every address has a plain page with one heading of its own", () => {
  assert.deepEqual(pageRoutes, routes);
  assert.throws(() => plainPage("en", "/projects/new"), /no plain page/);
  const headings = new Set<string>();
  for (const { locale, route, html } of pages) {
    const slug = projectSlugFromRoute(route);
    assert.deepEqual(all(html, /<h1>([^<]*)<\/h1>/g), [slug ? projectCaseStudies[locale][slug].title : route === "/projects" ? projectsCopy[locale].heading : personName], `${locale} ${route}`);
    assert.ok(all(html, /<h2>([^<]+)<\/h2>/g).length >= 5, `${locale} ${route} says little`);
    assert.doesNotMatch(html, /undefined|\[object|\bnull\b/);
    assert.ok(!html.includes(contactDetails.phone.href) && !html.includes(contactDetails.phone.display), "the phone number is not for the plain page");
    // What a script failure would say is no part of the page's text.
    assert.ok(!html.replace(/<[^>]*>/g, " ").includes(recoveryCopy[locale].message) && html.includes(`data-reload="${recoveryCopy[locale].reload}"`));
    headings.add(`${locale} ${all(html, /<main>([\s\S]{200})/g)}`);
    const ids = all(html, / id="([^"]+)"/g);
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(ids.length > 0, route === "/" || route === "/projects", "only the homepage and the list of projects are linked to by section");
    // The CV of the page's language is the only one it offers.
    assert.deepEqual([...new Set(all(html, /href="(\/assets\/[^"]+)"/g))], route === "/" || route === "/cv" ? [cvHref(locale)] : []);
  }
  assert.ok(headings.size >= 21);
});

test("a plain case study names its first drawing an example, and has a heading for sources only where it has some", () => {
  for (const locale of supportedLocales) {
    const [ui, { illustrative }] = [caseStudyUiCopy[locale], sceneUiCopy[locale]];
    for (const slug of caseStudySlugs) {
      const html = plainPage(locale, `/projects/${slug}`);
      const { links, demonstration, nextSlug } = projectCaseStudies[locale][slug];
      assert.ok(html.includes(`<strong>${illustrative}: ${sceneTitles[locale][caseStudyChapters[slug][0]].title}</strong>`), `${locale} ${slug}`);
      assert.equal(html.includes(`<h2>${ui.projectLinks}</h2>`), links.length > 0, `${locale} ${slug} sources`);
      assert.ok(html.includes(`href="${localizedPath(`/projects/${nextSlug}`, locale)}"`), `${locale} ${slug} has no way on`);
      assert.equal(html.includes(`<h2>${ui.method} (${illustrative})</h2>`), Boolean(demonstration));
    }
  }
});

test("the plain homepage has every section that the navigation leads to", () => {
  for (const locale of supportedLocales) {
    const ids = all(plainPage(locale, "/"), / id="([^"]+)"/g);
    for (const id of ["work", "projects", "experience", "journey", "technical-stack", "contact"]) assert.ok(ids.includes(id), id);
  }
});

test("the plain list of projects has all of them, each under the id the designed page leads to", () => {
  for (const locale of supportedLocales) {
    assert.deepEqual(all(plainPage(locale, "/projects"), / id="([^"]+)"/g), [...projectIds]);
    // The homepage leads there, also from the place its second section of projects had.
    const home = plainPage(locale, "/");
    assert.match(home, new RegExp(`<p id="additional-work"><strong><a href="${localizedPath("/projects", locale)}">[^<]*\\b${projectIds.length}\\b`));
    // One collection: one heading for the page and one of the same level for each project, and none between them.
    const index = plainPage(locale, "/projects");
    assert.deepEqual([all(index, /<h1>([^<]+)<\/h1>/g).length, all(index, /<h2>([^<]+)<\/h2>/g).length, all(index, /<h3>([^<]+)<\/h3>/g).length], [1, projectIds.length, 0]);
    const list = JSON.stringify(structuredDataForRoute(locale, "/projects"));
    assert.equal(list.match(/"@type":"ListItem"/g)?.length, projectIds.length);
  }
});

test("the links of a plain page lead to final addresses, and not to the page itself", () => {
  for (const { locale, route, html } of pages) {
    const internal = all(html, /<a href="(\/[^"]*)"/g).filter((href) => !href.startsWith("/assets/")).map((href) => href.split("#")[0]);
    for (const href of internal) {
      assert.ok(href.endsWith("/") && isKnownPortfolioRoute(routePathFromLocalized(href)), `${locale} ${route} links to ${href}`);
    }
    if (route !== "/") assert.ok(!internal.includes(localizedPath(route, locale)), `${locale} ${route} links to itself`);
    assert.ok(internal.includes(localizedPath("/", locale)) && (route === "/cv" || internal.includes(localizedPath("/cv", locale))));
    for (const other of supportedLocales) if (other !== locale) assert.ok(internal.includes(localizedPath(route, other)), `${locale} ${route} has no link to ${other}`);
  }
});

test("an address is the same in the canonical link, the alternates and the structured data", () => {
  for (const { locale, route } of pages) {
    const canonical = absoluteLocalizedUrl(route, locale);
    assert.ok(canonical.endsWith("/") && !/[?#]/.test(canonical));
    assert.equal(localeFromPath(new URL(canonical).pathname), locale);
    const alternates = languageAlternates(route);
    assert.deepEqual(alternates.map(({ hrefLang }) => hrefLang), ["en", "de", "it", "x-default"]);
    assert.ok(alternates.some(({ href }) => href === canonical), "a page names itself among its languages");
    assert.ok(JSON.stringify(structuredDataForRoute(locale, route)).includes(`"url":"${canonical}"`));
  }
  assert.equal(absoluteLocalizedUrl("/de/cv/index.html", "de"), `${siteOrigin}/de/cv/`);
  assert.equal(routePathFromLocalized("/index.html"), "/");
});

test("the thesis has an author, the team projects have a contributor, and a missing page describes nothing", () => {
  for (const locale of supportedLocales) {
    assert.match(JSON.stringify(structuredDataForRoute(locale, "/projects/nl2map")), /"author":\{/);
    for (const route of ["/projects/se4g", "/projects/landslide"]) {
      const data = JSON.stringify(structuredDataForRoute(locale, route));
      assert.ok(data.includes('"contributor":{') && !data.includes('"author"'), route);
    }
    assert.equal(structuredDataForRoute(locale, "/nowhere"), null);
  }
  assert.deepEqual(languageAlternates("/nowhere"), []);
  assert.deepEqual(all(plainPage("en", null), /<p lang="([^"]+)">/g), ["en", "de", "it"]);
});

test("the first screen is written in the page's language", () => {
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8").replace(/<!-- development -->[\s\S]*?<!-- \/development -->/, "");
  for (const locale of supportedLocales) {
    const page = localizedPrepaint(html, locale);
    const { role, tagline, exploreWork, skipIntro, phases, journey } = heroCopy[locale];
    for (const label of [role.replaceAll("&", "&amp;"), tagline, exploreWork, skipIntro, phases[0], journey.toLocaleUpperCase(locale)]) assert.ok(page.includes(`>${label}<`), `${locale} ${label}`);
    assert.deepEqual(all(page, /active-language" data-prepaint-language="(\w+)"/g), [locale]);
  }
});
