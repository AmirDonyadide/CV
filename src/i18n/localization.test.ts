import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { cvHref } from "../data/cv.ts";
import { personName } from "../data/person.ts";
import { caseStudySlugs, compactProjectIds, homeProjects, projectIds } from "../data/projects.ts";
import { compareMetricsCopy } from "../scenes/copy/forecast.copy.ts";
import { addressCopy } from "../scenes/copy/safe-address.copy.ts";
import { precisionCopy } from "../scenes/copy/safe-precision.copy.ts";
import { requestsCopy } from "../scenes/copy/safe-requests.copy.ts";
import { sceneTitles } from "../scenes/scenes.titles.ts";
import { additionalWorkCopy } from "../sections/AdditionalWork/additionalWork.copy.ts";
import { contactCopy } from "../sections/Contact/contact.copy.ts";
import { experienceCopy } from "../sections/Experience/experience.copy.ts";
import { heroCopy } from "../sections/Hero/hero.copy.ts";
import type { Locale } from "../sections/Hero/hero.types.ts";
import { caseStudyUiCopy, projectCaseStudies } from "../sections/ProjectCaseStudy/projectCaseStudy.copy.ts";
import { projectsCopy } from "../sections/Projects/projects.copy.ts";
import { quickCvCopy } from "../sections/QuickCV/quickCv.copy.ts";
import { FORECAST_MODEL, homepageProjects, selectedWorkCopy } from "../sections/SelectedWork/selectedWork.copy.ts";
import { technicalStackCopy } from "../sections/TechnicalStack/technicalStack.copy.ts";
import { seoContent } from "../seo/seo.data.ts";
import { formatNumber } from "./formatNumber.ts";
import { localizedHref, supportedLocales } from "./routing.ts";

const translations: Locale[] = ["de", "it"];
const slugs = caseStudySlugs;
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
  assert.equal(new Set(projectIds).size, 9);
  assert.deepEqual([...homeProjects], ["safe-geocoding", "forecast-sites", "nl2map"], "the homepage shows these three, in this order");
  assert.deepEqual([...projectIds], [...caseStudySlugs, ...compactProjectIds]);
  for (const locale of supportedLocales) {
    const [selected, additional] = [selectedWorkCopy[locale], additionalWorkCopy[locale]];
    assert.deepEqual(selected.projects.map(({ slug }) => slug), [...caseStudySlugs]);
    assert.deepEqual(homepageProjects(locale).map(({ slug }) => slug), [...homeProjects]);
    assert.deepEqual(additional.projects.map(({ id }) => id), [...compactProjectIds]);
    assert.match(selected.allProjects, /\{count\}/);
    // PoliYoga has no public repository, and no text may say otherwise.
    assert.equal(additional.projects.find(({ id }) => id === "poliyoga")?.href, undefined);
  }
});

/** Every text of the site that is about SAFE, in one language: case study, homepage, employment, metadata and drawings. */
const safeTexts = (locale: Locale) => JSON.stringify([
  projectCaseStudies[locale]["safe-geocoding"], selectedWorkCopy[locale].projects.find(({ slug }) => slug === "safe-geocoding"), seoContent[locale].projects["safe-geocoding"],
  experienceCopy[locale].roles.find(({ id }) => id === "safe"), (["safe-address", "safe-requests", "safe-precision"] as const).map((id) => sceneTitles[locale][id]),
  addressCopy[locale], requestsCopy[locale], precisionCopy[locale],
]);

test("the two English geospatial job titles use the same spelling", () => {
  const { roles } = experienceCopy.en;
  assert.equal(roles.find(({ id }) => id === "safe")?.role, "Geospatial Data Engineer");
  assert.equal(roles.find(({ id }) => id === "iip")?.role, "Geospatial Developer");
});

test("the geocoding project has one name everywhere, and the institute keeps its credit", () => {
  const titles: Record<Locale, string> = { en: "Locating Addresses", de: "Adressen verorten", it: "Localizzare indirizzi" };
  for (const locale of supportedLocales) {
    const study = projectCaseStudies[locale]["safe-geocoding"];
    const card = selectedWorkCopy[locale].projects.find(({ slug }) => slug === "safe-geocoding");
    const organization = experienceCopy[locale].roles.find(({ id }) => id === "safe")?.organization ?? "";
    for (const text of [study, card]) assert.deepEqual([text?.shortTitle, text?.title], ["Geocoding Pipeline", titles[locale]]);
    for (const text of [study.context, card?.context ?? "", seoContent[locale].projects["safe-geocoding"].description]) assert.ok(text.includes(organization), text);
    assert.equal(projectCaseStudies[locale].landslide.nextTitle, "Geocoding Pipeline");
    assert.ok(technicalStackCopy[locale].groups.some(({ lines }) => lines.some(({ usedIn }) => usedIn.includes("Geocoding Pipeline"))));
    assert.equal(seoContent[locale].projects["safe-geocoding"].entityName, "Geocoding Pipeline");
    assert.doesNotMatch(JSON.stringify([projectCaseStudies[locale], selectedWorkCopy[locale], seoContent[locale], technicalStackCopy[locale]]), /SAFE Geocod|SAFE-Geok|Locating company|Firmenadressen|indirizzi aziendali"/);
  }
});

test("SAFE is told as employment and Python as a skill, and everything else on its page as an example of this portfolio", () => {
  const role: Record<Locale, RegExp> = {
    en: /work on preparing company addresses for geocoding and checking location data/, de: /Unternehmensadressen für die Geokodierung aufzubereiten und Standortdaten zu prüfen/,
    it: /preparazione di indirizzi aziendali per il geocoding e alla verifica dei dati di localizzazione/,
  };
  const own: Record<Locale, RegExp> = { en: /independent.*for this portfolio.*invented/, de: /unabhängig.*für dieses Portfolio.*erfunden/, it: /indipendente.*per questo portfolio.*inventat/ };
  const independent: Record<Locale, RegExp> = { en: /independent example/i, de: /unabhängiges Beispiel/, it: /esempio indipendente/i };
  // Python is the only tool that is named (checked below), and nothing is said about a repository or a state of the work.
  const beyond = /repositor|github|evalua|valutat|in development|in Entwicklung|in sviluppo|not public|nicht öffentlich|non sono pubblic/i;
  for (const locale of supportedLocales) {
    const study = projectCaseStudies[locale]["safe-geocoding"];
    const card = selectedWorkCopy[locale].projects.find(({ slug }) => slug === "safe-geocoding");
    for (const text of [study.summary, study.contribution[0], card?.summary ?? ""]) assert.match(text, role[locale]);
    for (const text of [study.summary, card?.summary ?? ""]) assert.match(text, own[locale]);
    // The words under each drawing and the ones above the first figure say so as well.
    for (const text of [sceneTitles[locale]["safe-address"].summary, seoContent[locale].projects["safe-geocoding"].description, ...[addressCopy, requestsCopy, precisionCopy].map((copy) => copy[locale].note)]) assert.match(text, independent[locale]);
    assert.ok(study.demonstration, "data, method and results are headed as an example");
    assert.deepEqual([study.technologies, card?.technologies, study.technologiesLabel, card?.technologiesLabel], [["Python"], ["Python"], technicalStackCopy[locale].heading, technicalStackCopy[locale].heading]);
    assert.deepEqual([study.links, study.linksNote, card?.evidenceLinks], [[], undefined, []]);
    assert.doesNotMatch(safeTexts(locale), beyond);
    assert.doesNotMatch(safeTexts(locale), /https?:|www\./);
  }
});

test("FORECAST-sites says what was built, whose model it is and what belongs to the demonstration", () => {
  const theirs: Record<Locale, RegExp> = { en: /did not design the scenarios or the model/, de: /Die Szenarien und das Modell habe ich nicht entworfen/, it: /Non ho progettato gli scenari né il modello/ };
  const built: Record<Locale, RegExp> = { en: /I built an interactive dashboard/, de: /habe ich ein interaktives Dashboard entwickelt/, it: /ho sviluppato una dashboard interattiva/ };
  const demonstration: Record<Locale, RegExp> = { en: /belong to this demonstration/, de: /gehören zu dieser Demonstration/, it: /appartengono a questa dimostrazione/ };
  const beyond = /colleague|Kolleg|collegh[ie]|is mine|ist von mir|è mia|not public|nicht öffentlich|non è pubblic|non sono pubblic|source code|Quellcode|codice della/i;
  for (const locale of supportedLocales) {
    const study = projectCaseStudies[locale]["forecast-sites"];
    const card = selectedWorkCopy[locale].projects.find(({ slug }) => slug === "forecast-sites");
    assert.match(study.contribution.join(" "), theirs[locale]);
    assert.match(study.contribution.join(" "), built[locale]);
    assert.match(study.outputs.join(" "), demonstration[locale]);
    assert.doesNotMatch(JSON.stringify([study, card]), beyond);
    // The only link leads to the model of others. It says whose it is, and is never the page's first action.
    for (const links of [study.links, card?.evidenceLinks ?? []]) {
      assert.deepEqual(links.map(({ href }) => href), [FORECAST_MODEL]);
      for (const { label } of links) assert.match(label, /Fraunhofer ISI/);
    }
    assert.deepEqual(study.links.map(({ ofOthers }) => ofOthers), [true]);
    // No tool is named for the dashboard: the list is headed as what the work was about.
    assert.ok(study.technologiesLabel && study.technologiesLabel !== caseStudyUiCopy[locale].technology);
    // A change from zero has no percentage, and the example says why.
    assert.match(compareMetricsCopy[locale].stops[2].text, { en: /change from zero is undefined/, de: /Änderung gegenüber null ist nicht definiert/, it: /variazione percentuale rispetto a zero non è definita/ }[locale]);
  }
});

test("neither of the two projects shows a count, a rate or a share as its result", () => {
  for (const locale of supportedLocales) {
    const { "forecast-sites": dashboard, "safe-geocoding": addresses } = projectCaseStudies[locale];
    assert.doesNotMatch(JSON.stringify([dashboard, addresses]), /\d+(?:[.,]\d+)?\s?%|\d{3,}/);
  }
});

test("the next project leads through all case studies and back to the first", () => {
  for (const locale of supportedLocales) {
    const visited: string[] = [];
    let slug: (typeof caseStudySlugs)[number] = caseStudySlugs[0];
    do {
      visited.push(slug);
      const study: { nextSlug: (typeof caseStudySlugs)[number]; nextTitle: string } = projectCaseStudies[locale][slug];
      assert.ok(study.nextTitle.length > 0);
      slug = study.nextSlug;
    } while (slug !== caseStudySlugs[0] && visited.length < 9);
    assert.deepEqual(visited, [...caseStudySlugs]);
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
