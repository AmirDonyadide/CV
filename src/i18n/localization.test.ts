import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { contactCopy } from "../sections/Contact/contact.copy.ts";
import { heroCopy } from "../sections/Hero/hero.copy.ts";
import type { Locale } from "../sections/Hero/hero.types.ts";
import { projectCaseStudies } from "../sections/ProjectCaseStudy/projectCaseStudy.copy.ts";
import { quickCvCopy } from "../sections/QuickCV/quickCv.copy.ts";
import { technicalStackCopy } from "../sections/TechnicalStack/technicalStack.copy.ts";
import { seoContent } from "../seo/seo.data.ts";
import { formatNumber } from "./formatNumber.ts";
import { localizedHref, supportedLocales } from "./routing.ts";

const translations: Locale[] = ["de", "it"];
const slugs = ["nl2map", "se4g", "landslide"] as const;
const indexHtml = readFileSync(new URL("../../index.html", import.meta.url), "utf8");

test("displayed numbers use the page language's separators and keep their precision", () => {
  const share = 778 / 850 * 100;
  assert.deepEqual(supportedLocales.map((locale) => formatNumber(share, locale, 2)), ["91.53", "91,53", "91,53"]);
  assert.equal(formatNumber(-0.985611, "en", 6), "−0.985611");
  assert.equal(formatNumber(-0.985611, "de", 6), "−0,985611");
  assert.equal(formatNumber(3948, "en"), "3,948");
  assert.equal(formatNumber(3948, "de"), "3.948");
  // Italian may leave a four-digit number ungrouped; it must never show the English comma.
  assert.match(formatNumber(3948, "it"), /^3\.?948$/);
});

test("each language has one role and tagline in the hero, the metadata and the no-JavaScript fallback", () => {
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
      ...[copy.work, copy.experience, copy.journey, copy.stack, copy.contact, copy.skipIntro, copy.quickCv].map(upper),
      copy.role, copy.tagline, copy.exploreWork, copy.downloadCv, contactCopy[locale].downloadDetail,
      ...copy.metadataStates[0],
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

test("every CV download names the PDF's language before the click", () => {
  const german: Record<Locale, RegExp> = { en: /German/i, de: /Deutsch/i, it: /tedesco/i };
  for (const locale of supportedLocales) {
    for (const label of [contactCopy[locale].downloadDetail, seoContent[locale].downloadCv, quickCvCopy[locale].footer]) {
      assert.match(label, /PDF/);
      assert.match(label, german[locale]);
    }
  }
});

test("case studies keep the same structure in every language", () => {
  const lists = ["problem", "contribution", "data", "method", "outputs", "technologies", "evidence", "links"] as const;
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

test("translated figures never fall back to the English caption", () => {
  for (const locale of translations) {
    for (const slug of slugs) {
      projectCaseStudies[locale][slug].evidence.forEach((figure, index) => {
        assert.notEqual(figure.caption, projectCaseStudies.en[slug].evidence[index].caption, `${locale} ${slug} figure ${index + 1}`);
      });
    }
  }
});

test("switching language keeps the route, the query and the hash", () => {
  assert.equal(localizedHref("/projects/se4g?ref=a#method-title", "de"), "/de/projects/se4g?ref=a#method-title");
  assert.equal(localizedHref("/de/projects/se4g?ref=a#method-title", "it"), "/it/projects/se4g?ref=a#method-title");
  assert.equal(localizedHref("/it/cv#quick-cv-projects", "en"), "/cv#quick-cv-projects");
  assert.equal(localizedHref("/#contact", "it"), "/it/#contact");
});
