import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { cvHref } from "../data/cv.ts";
import { personName } from "../data/person.ts";
import { furtherProjectIds, furtherProjectNames, flagshipSlugs, projectIds } from "../data/projects.ts";
import { additionalWorkCopy } from "../sections/AdditionalWork/additionalWork.copy.ts";
import { contactCopy } from "../sections/Contact/contact.copy.ts";
import { heroCopy } from "../sections/Hero/hero.copy.ts";
import type { Locale } from "../sections/Hero/hero.types.ts";
import { projectCaseStudies } from "../sections/ProjectCaseStudy/projectCaseStudy.copy.ts";
import { projectsCopy } from "../sections/Projects/projects.copy.ts";
import { quickCvCopy } from "../sections/QuickCV/quickCv.copy.ts";
import { selectedWorkCopy } from "../sections/SelectedWork/selectedWork.copy.ts";
import { technicalStackCopy } from "../sections/TechnicalStack/technicalStack.copy.ts";
import { seoContent } from "../seo/seo.data.ts";
import { formatNumber } from "./formatNumber.ts";
import { localizedHref, supportedLocales } from "./routing.ts";

const translations: Locale[] = ["de", "it"];
const slugs = ["nl2map", "se4g", "landslide"] as const;
const indexHtml = readFileSync(new URL("../../index.html", import.meta.url), "utf8");

test("displayed numbers use the page language's separators and keep their precision", () => {
  assert.deepEqual(supportedLocales.map((locale) => formatNumber(12345.678, locale, 2)), ["12,345.68", "12.345,68", "12.345,68"]);
  assert.equal(formatNumber(-0.985611, "en", 6), "−0.985611");
  assert.equal(formatNumber(-0.985611, "de", 6), "−0,985611");
  assert.equal(formatNumber(3948, "en"), "3,948");
  assert.equal(formatNumber(3948, "de"), "3.948");
  // Italian may leave a four-digit number ungrouped; it must never show the English comma.
  assert.match(formatNumber(3948, "it"), /^3\.?948$/);
});

test("each language has one role and tagline in the hero, and the metadata", () => {
  for (const locale of supportedLocales) {
    const { role, tagline } = heroCopy[locale];
    assert.equal(seoContent[locale].role, role);
    assert.equal(seoContent[locale].tagline, tagline);
    assert.ok(seoContent[locale].home.title.endsWith(` | ${role}`), `${locale} home title does not end with the role`);
  }
});

test("the pre-paint hero in index.html mirrors the mounted hero", () => {
  for (const locale of supportedLocales) {
    const copy = heroCopy[locale];
    const upper = (label: string) => label.toLocaleUpperCase(locale);
    const mirrored = [
      ...[copy.work, copy.experience, copy.journey, copy.stack, copy.contact, copy.quickCv].map(upper),
      copy.skipIntro,
      copy.role, copy.tagline, copy.exploreWork, copy.downloadCv, contactCopy[locale].downloadDetail,
      copy.phases[0],
    ];
    for (const text of mirrored) {
      // English is the static markup; German and Italian are swapped in by the inline script.
      const expected = locale === "en" ? `>${text.replaceAll("&", "&amp;")}<` : `"${text}"`;
      assert.ok(indexHtml.includes(expected), `index.html pre-paint is missing ${locale} ${expected}`);
    }
  }
});

test("Skills has one label in the navigation, the section heading and the Quick CV", () => {
  for (const locale of supportedLocales) {
    assert.equal(technicalStackCopy[locale].heading, heroCopy[locale].stack);
    assert.equal(quickCvCopy[locale].coreTechnologies, heroCopy[locale].stack);
  }
});

test("every page offers the CV in its own language, and says so before the click", () => {
  const own: Record<Locale, RegExp> = { en: /English/, de: /Deutsch/, it: /italiano/i };
  for (const locale of supportedLocales) {
    assert.equal(cvHref(locale), `/assets/Amir-Donyadide-CV-${locale.toUpperCase()}.pdf`);
    for (const label of [contactCopy[locale].downloadDetail, seoContent[locale].downloadCv, quickCvCopy[locale].footer]) {
      assert.match(label, /PDF/);
      assert.match(label, own[locale]);
    }
  }
});

test("the name used in public is the same in the template, the metadata and the pages, and the full name is not used", () => {
  assert.equal(personName, "Amir Donyadide");
  const { home } = seoContent.en;
  const escaped = home.title.replaceAll("&", "&amp;");
  assert.ok(indexHtml.includes(`<title>${escaped}</title>`) && indexHtml.includes(`<meta name="author" content="${personName}" />`));
  assert.equal(indexHtml.split(`content="${home.description}"`).length, 4, "description, Open Graph and Twitter");
  assert.ok(indexHtml.includes(personName.split(" ").map((part) => `<span>${part.toUpperCase()}</span>`).join("")));
  for (const locale of supportedLocales) {
    const { home: start, quickCv, notFound, projectIndex, projects } = seoContent[locale];
    for (const { title } of [start, quickCv, notFound, projectIndex, ...Object.values(projects)]) assert.ok(title.includes(personName), title);
  }
  const texts = [indexHtml, ...[seoContent, heroCopy, quickCvCopy, contactCopy, projectCaseStudies, projectsCopy].map((copy) => JSON.stringify(copy))];
  for (const text of texts) assert.doesNotMatch(text, /Amirhossein|Donyadidegan/);
});

test("the projects are the same in the inventory and in every text, and the link to all of them says how many there are", () => {
  assert.equal(new Set(projectIds).size, 7);
  for (const locale of supportedLocales) {
    const [selected, additional] = [selectedWorkCopy[locale], additionalWorkCopy[locale]];
    assert.deepEqual(selected.projects.map(({ slug }) => slug), [...flagshipSlugs]);
    assert.deepEqual(additional.projects.map(({ id }) => id), [...furtherProjectIds]);
    assert.deepEqual(additional.projects.map(({ title }) => title), Object.values(furtherProjectNames));
    assert.match(selected.allProjects, /\{count\}/);
    assert.match(selected.furtherProjects, /\{names\}/);
    // The introduction names the projects with a case study.
    for (const { shortTitle } of selected.projects) assert.ok(projectsCopy[locale].introduction.includes(shortTitle), `${locale} ${shortTitle}`);
    // PoliYoga has no public repository, and no text may say otherwise.
    assert.equal(additional.projects.find(({ id }) => id === "poliyoga")?.href, undefined);
  }
});

test("case studies keep the same structure in every language", () => {
  const lists = ["problem", "contribution", "data", "method", "outputs", "technologies", "links"] as const;
  for (const locale of translations) {
    for (const slug of slugs) {
      for (const list of lists) {
        assert.equal(projectCaseStudies[locale][slug][list].length, projectCaseStudies.en[slug][list].length, `${locale} ${slug}.${list}`);
      }
    }
  }
  // Collect, Represent, Classify, Apply, Evaluate.
  for (const locale of supportedLocales) assert.equal(projectCaseStudies[locale].nl2map.method.length, 5);
});

test("switching language keeps the route, the query and the hash", () => {
  assert.equal(localizedHref("/projects/se4g?ref=a#method-title", "de"), "/de/projects/se4g/?ref=a#method-title");
  assert.equal(localizedHref("/de/projects/se4g/?ref=a#method-title", "it"), "/it/projects/se4g/?ref=a#method-title");
  assert.equal(localizedHref("/it/cv#quick-cv-projects", "en"), "/cv/#quick-cv-projects");
  assert.equal(localizedHref("/#contact", "it"), "/it/#contact");
});
