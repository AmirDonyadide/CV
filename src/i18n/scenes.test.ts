import assert from "node:assert/strict";
import { test } from "node:test";
import { classifierCopy } from "../scenes/copy/classifier-sort.copy.ts";
import { ndviCopy } from "../scenes/copy/landsat-ndvi.copy.ts";
import { exposureCopy } from "../scenes/copy/landslide-exposure.copy.ts";
import { layersCopy } from "../scenes/copy/landslide-layers.copy.ts";
import { profileCopy } from "../scenes/copy/landslide-profile.copy.ts";
import { maskCopy } from "../scenes/copy/layeralterator-mask.copy.ts";
import { aggregateCopy } from "../scenes/copy/nl2map-aggregate.copy.ts";
import { editCopy } from "../scenes/copy/nl2map-edit.copy.ts";
import { removeCopy } from "../scenes/copy/nl2map-remove.copy.ts";
import { compareMetricsCopy, inspectCopy, linkedCopy } from "../scenes/copy/forecast.copy.ts";
import { readings } from "../scenes/copy/readings.copy.ts";
import { addressCopy } from "../scenes/copy/safe-address.copy.ts";
import { precisionCopy } from "../scenes/copy/safe-precision.copy.ts";
import { requestsCopy } from "../scenes/copy/safe-requests.copy.ts";
import { simplifyCopy } from "../scenes/copy/nl2map-simplify.copy.ts";
import { reflowCopy, reflowNames } from "../scenes/copy/poliyoga-reflow.copy.ts";
import { compareCopy } from "../scenes/copy/se4g-compare.copy.ts";
import { indicatorCopy } from "../scenes/copy/se4g-indicator.copy.ts";
import { locateCopy } from "../scenes/copy/se4g-locate.copy.ts";
import { fillSplitText, splitCopy } from "../scenes/copy/nl2map-split.copy.ts";
import { splitCounts } from "../scenes/nl2map/split.model.ts";
import { followedCell, followedIndex } from "../scenes/additional/ndvi.model.ts";
import { fillSceneCopy, type LocalizedSceneCopy, type SceneCopy } from "../scenes/scene.types.ts";
import {
  additionalScenes, caseStudyChapters, homePreviews, projectPreviews, sceneAnchor, sceneIds, type SceneId,
} from "../scenes/scenes.registry.ts";
import { caseStudySlugs } from "../data/projects.ts";
import { sceneTitles, sceneUiCopy } from "../scenes/scenes.titles.ts";
import { additionalWorkCopy } from "../sections/AdditionalWork/additionalWork.copy.ts";
import type { Locale } from "../sections/Hero/hero.types.ts";
import { caseStudyUiCopy, projectCaseStudies } from "../sections/ProjectCaseStudy/projectCaseStudy.copy.ts";
import { selectedWorkCopy } from "../sections/SelectedWork/selectedWork.copy.ts";
import { seoContent } from "../seo/seo.data.ts";
import { formatNumber } from "./formatNumber.ts";
import { supportedLocales } from "./routing.ts";

/** The text of every scene. The record is exhaustive: a scene without copy does not compile. */
const copies: Record<SceneId, LocalizedSceneCopy> = {
  "safe-address": addressCopy,
  "safe-requests": requestsCopy,
  "safe-precision": precisionCopy,
  "forecast-linked": linkedCopy,
  "forecast-inspect": inspectCopy,
  "forecast-compare": compareMetricsCopy,
  "nl2map-edit": editCopy,
  "nl2map-remove": removeCopy,
  "nl2map-simplify": simplifyCopy,
  "nl2map-aggregate": aggregateCopy,
  "se4g-locate": locateCopy,
  "se4g-compare": compareCopy,
  "se4g-indicator": indicatorCopy,
  "landslide-profile": profileCopy,
  "landslide-layers": layersCopy,
  "landslide-exposure": exposureCopy,
  "landsat-ndvi": ndviCopy,
  "layeralterator-mask": maskCopy,
  "poliyoga-reflow": reflowCopy,
  "classifier-sort": classifierCopy,
};

/** Values the scenes fill in from their geometry. A placeholder outside this list would be shown as typed. */
const placeholders: Partial<Record<SceneId, readonly string[]>> = {
  "safe-address": ["agreeing", "chosen", "compared", "conflict", "fields", "filled", "match", "missing", "n", "place", "postcode", "rival", "rivalPostcode", "spaces", "street", "town", "unit", "verdicts"],
  "safe-requests": ["apart", "formCount", "forms", "id", "n", "postcode", "requests", "rowIds", "rows", "served", "text"],
  "safe-precision": ["all", "candidates", "cell", "n", "name", "outcome", "place", "points", "requests"],
  "se4g-compare": ["scenario", "base"],
  "se4g-locate": ["n", "total"],
  "se4g-indicator": ["n"],
  "landslide-exposure": ["n", "total"],
  "landsat-ndvi": ["nir", "red", "ndvi"],
  "layeralterator-mask": ["changed", "unchanged", "percent"],
};

/**
 * Labels that read the same in every language: band and index names, the
 * worked formula made of placeholders, and words that German or Italian share.
 */
const sharedLabels = new Set(["NIR", "NDVI", "({nir} − {red}) / ({nir} + {red}) = {ndvi}", "Polygon", "Record"]);

const translations: Locale[] = ["de", "it"];
const slugs = caseStudySlugs;
const strings = (copy: SceneCopy) => [...copy.stops.flatMap((stop) => [stop.name, stop.text]), copy.note, ...Object.values(copy.labels)];
const slots = (text: string) => new Set(text.match(/\{\w+\}/g) ?? []);
const sameMembers = (actual: readonly string[], expected: readonly string[], message: string) => {
  assert.equal(actual.length, expected.length, message);
  assert.deepEqual(new Set(actual), new Set(expected), message);
};

test("twenty scenes have unique ids and anchors", () => {
  assert.equal(sceneIds.length, 20);
  assert.equal(new Set(sceneIds).size, 20);
  assert.equal(new Set(sceneIds.map(sceneAnchor)).size, 20);
  for (const id of sceneIds) assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)+$/, "ids are plain, language-independent slugs");
  sameMembers(Object.keys(copies), sceneIds, "scenes with copy");
});

test("chapters are in the approved order and every scene is placed once", () => {
  assert.deepEqual(caseStudyChapters, {
    "safe-geocoding": ["safe-address", "safe-requests", "safe-precision"],
    "forecast-sites": ["forecast-linked", "forecast-inspect", "forecast-compare"],
    nl2map: ["nl2map-remove", "nl2map-simplify", "nl2map-aggregate"],
    se4g: ["se4g-locate", "se4g-compare", "se4g-indicator"],
    landslide: ["landslide-profile", "landslide-layers", "landslide-exposure"],
  });
  assert.deepEqual(additionalScenes, {
    landsat: "landsat-ndvi",
    layeralterator: "layeralterator-mask",
    poliyoga: "poliyoga-reflow",
    classifier: "classifier-sort",
  });
  // Fifteen chapters, four standalone drawings and one composite homepage example.
  assert.equal(homePreviews.nl2map, "nl2map-edit");
  const placed = [...slugs.flatMap((slug) => caseStudyChapters[slug]), ...Object.values(additionalScenes), homePreviews.nl2map];
  sameMembers(placed, sceneIds, "scenes placed on a page");
  // A project is previewed by one scene, a chapter of its own case study.
  assert.deepEqual(slugs.map((slug) => projectPreviews[slug]), ["safe-address", "forecast-linked", "nl2map-remove", "se4g-indicator", "landslide-layers"]);
  for (const slug of slugs) assert.ok(caseStudyChapters[slug].includes(projectPreviews[slug]));
  // The scene and project lists do not depend on the page language.
  for (const locale of supportedLocales) {
    sameMembers(Object.keys(sceneTitles[locale]), sceneIds, `${locale} scene titles`);
    assert.deepEqual(additionalWorkCopy[locale].projects.map((project) => project.id), Object.keys(additionalScenes));
    assert.deepEqual(selectedWorkCopy[locale].projects.map((project) => project.slug), [...slugs]);
  }
});

test("every scene has a title, a summary, four named steps and a note in each language", () => {
  for (const locale of supportedLocales) {
    for (const id of sceneIds) {
      const { title, summary } = sceneTitles[locale][id];
      assert.ok(title.trim().length >= 8 && title.length <= 44, `${locale} ${id} title "${title}"`);
      assert.ok(summary.trim().length >= 40 && /[.!?]$/.test(summary), `${locale} ${id} summary`);
      const copy = copies[id][locale];
      assert.equal(copy.stops.length, 4, `${locale} ${id} needs four steps`);
      copy.stops.forEach((stop, index) => {
        assert.ok(stop.name.trim().length >= 4 && stop.name.length <= 44, `${locale} ${id} step ${index + 1} name "${stop.name}"`);
        assert.ok(stop.text.trim().length >= 30 && /[.!?]$/.test(stop.text), `${locale} ${id} step ${index + 1} text`);
      });
      assert.equal(new Set(copy.stops.map((stop) => stop.name)).size, 4, `${locale} ${id} repeats a step name`);
      assert.ok(copy.note.trim().length >= 40, `${locale} ${id} note`);
      for (const [key, label] of Object.entries(copy.labels)) assert.ok(label.trim().length > 0, `${locale} ${id} label ${key} is empty`);
      for (const text of strings(copy)) assert.equal(text, text.trim(), `${locale} ${id}: "${text}" has stray spaces`);
    }
  }
});

test("German and Italian scenes never fall back to the English text", () => {
  for (const locale of translations) {
    assert.notEqual(sceneUiCopy[locale].illustrative, sceneUiCopy.en.illustrative);
    for (const id of sceneIds) {
      const english = copies[id].en;
      const translated = copies[id][locale];
      assert.notEqual(sceneTitles[locale][id].title, sceneTitles.en[id].title, `${locale} ${id} title`);
      assert.notEqual(sceneTitles[locale][id].summary, sceneTitles.en[id].summary, `${locale} ${id} summary`);
      assert.notEqual(translated.note, english.note, `${locale} ${id} note`);
      translated.stops.forEach((stop, index) => {
        assert.notEqual(stop.name, english.stops[index].name, `${locale} ${id} step ${index + 1} name`);
        assert.notEqual(stop.text, english.stops[index].text, `${locale} ${id} step ${index + 1} text`);
      });
      sameMembers(Object.keys(translated.labels), Object.keys(english.labels), `${locale} ${id} labels`);
      for (const [key, label] of Object.entries(translated.labels)) {
        if (label === english.labels[key]) assert.ok(sharedLabels.has(label), `${locale} ${id} label ${key} is still English: "${label}"`);
      }
    }
  }
  // The two translations are different languages, not copies of each other.
  for (const id of sceneIds) assert.notEqual(copies[id].de.note, copies[id].it.note);
});

test("placeholders match in every language and are all filled", () => {
  for (const id of sceneIds) {
    const expected = new Set((placeholders[id] ?? []).map((name) => `{${name}}`));
    for (const locale of supportedLocales) {
      const copy = copies[id][locale];
      assert.deepEqual(slots(strings(copy).join(" ")), expected, `${locale} ${id} placeholders`);
      // String by string, a translation uses the placeholders of its English source.
      strings(copy).forEach((text, index) => assert.deepEqual(slots(text), slots(strings(copies[id].en)[index]), `${locale} ${id}: "${text}"`));
      const values = Object.fromEntries((placeholders[id] ?? []).map((name) => [name, "7"]));
      assert.ok(!strings(fillSceneCopy(copy, values)).join(" ").includes("{"), `${locale} ${id} leaves a placeholder unfilled`);
    }
  }
  // An unknown placeholder is left as typed, so it shows up in a review instead of vanishing.
  assert.equal(fillSceneCopy(copies["se4g-indicator"].en, {}).stops[3].text.includes("{n}"), copies["se4g-indicator"].en.stops[3].text.includes("{n}"));
  assert.equal(fillSceneCopy({ ...removeCopy.en, note: "{a} and {b}" }, { a: 1 }).note, "1 and {b}");
});

test("the measurements beside the drawings are worded in every language, with the same numbers in them", () => {
  for (const locale of supportedLocales) {
    sameMembers(Object.keys(readings[locale]), Object.keys(readings.en), `${locale} readings`);
    for (const [name, text] of Object.entries(readings[locale])) {
      const english = readings.en[name as keyof typeof readings.en];
      assert.deepEqual(slots(text), slots(english), `${locale} ${name}`);
      assert.ok(slots(text).size > 0, `${name} holds no number`);
      if (locale !== "en") assert.notEqual(text, english, `${locale} ${name} is still English`);
    }
  }
});

test("the controls of an example are named in every language", () => {
  const names = ["illustrative", "stepsLabel", "loading", "loadFailed", "howItWorks", "chaptersLabel"] as const;
  for (const locale of supportedLocales) {
    const ui = sceneUiCopy[locale];
    for (const name of names) assert.ok(ui[name].trim().length >= 6, `${locale} ${name}`);
    assert.match(ui.stepOf(2, 4), /2.*4/);
    if (locale !== "en") {
      for (const name of names) assert.notEqual(ui[name], sceneUiCopy.en[name], `${locale} ${name} is still English`);
      assert.notEqual(ui.stepOf(2, 4), sceneUiCopy.en.stepOf(2, 4));
    }
    // A step button is announced as "Step 2 of 4: name"; the names are the scene's own.
    assert.ok(selectedWorkCopy[locale].illustrationsLabel.trim().length >= 6);
  }
  assert.deepEqual(supportedLocales.map((locale) => sceneUiCopy[locale].howItWorks), ["How it works", "So funktioniert es", "Come funziona"]);
});

test("every example says it is illustrative and what is invented", () => {
  const invented: Record<Locale, RegExp> = {
    en: /invented|drawn for this page|drawn by hand|illustrative/i,
    de: /erfunden|für diese Seite gezeichnet|von Hand|illustrativ/i,
    it: /inventat|disegnat[oi] per questa pagina|a mano|illustrativ/i,
  };
  for (const locale of supportedLocales) for (const id of sceneIds) assert.match(copies[id][locale].note, invented[locale], `${locale} ${id} note`);
});

test("NL2MAP examples name a prompt, an operation and its application, and claim no tested input", () => {
  const applied: Record<Locale, RegExp> = { en: /^Apply/, de: /anwenden$/, it: /^Applicare/ };
  const untested: Record<Locale, RegExp> = { en: /does not show|not output|not a result/, de: /belegt nicht|keine Ausgabe|kein Ergebnis/, it: /non dimostra|non è un output|non un risultato/ };
  for (const locale of supportedLocales) {
    assert.match(removeCopy[locale].stops[3].name, applied[locale]);
    assert.match(editCopy[locale].note, untested[locale]);
    for (const copy of [removeCopy, simplifyCopy, aggregateCopy]) {
      const { labels, note } = copy[locale] as SceneCopy;
      assert.ok(labels.prompt.endsWith("."), "the example prompt is a sentence");
      assert.ok(labels.operation.includes("·"), "the operation is shown with its target");
      assert.match(note, untested[locale], `${locale}: ${note}`);
    }
    // Collect, Represent, Classify, Apply, Evaluate stay five stages, with Apply fourth.
    assert.equal(projectCaseStudies[locale].nl2map.method.length, 5);
  }
  assert.deepEqual(supportedLocales.map((locale) => projectCaseStudies[locale].nl2map.method[3].title), ["Apply", "Anwenden", "Applicare"]);
  // Study pair 1069 was a participant stimulus and is not part of the site.
  for (const locale of supportedLocales) assert.ok(!JSON.stringify([projectCaseStudies[locale], copies]).includes("1069"));
});

test("SE4G never adds up its three scenario counts or shows them as shares", () => {
  for (const locale of supportedLocales) {
    const everything = JSON.stringify([projectCaseStudies[locale].se4g, selectedWorkCopy[locale], seoContent[locale], sceneTitles[locale], locateCopy[locale], compareCopy[locale], indicatorCopy[locale]]);
    assert.ok(!everything.includes("850"), `${locale} adds 778, 36 and 36`);
    assert.ok(!/91[.,]5|4[.,]2\d? ?%/.test(everything), `${locale} shows the counts as shares`);
    // The documented counts are quoted once, as what the results open with: beside each other, never as
    // parts of a whole, and with the note that the scenarios can overlap.
    const { counts, split, note } = projectCaseStudies[locale].se4g.finding;
    assert.deepEqual(counts?.map(({ value }) => value), [778, 36, 36]);
    assert.equal(split, undefined);
    assert.match(note, /overlap|überschneiden|sovrappor/);
    assert.ok(!everything.replace(JSON.stringify(counts), "").includes("778"), `${locale} quotes the counts twice`);
    // The indicator example shows a panel without values: its text holds no figure but the building count.
    const indicatorText = strings(indicatorCopy[locale]).join(" ").replaceAll("{n}", "");
    assert.ok(!/\d/.test(indicatorText), `${locale} indicator example shows a number: ${indicatorText.match(/\S*\d\S*/)?.[0]}`);
  }
  // The extent is called schematic wherever it is introduced.
  const schematic: Record<Locale, RegExp> = { en: /schematic/i, de: /schematisch/i, it: /schematic/i };
  for (const locale of supportedLocales) assert.match(locateCopy[locale].stops[2].text, schematic[locale]);
});

test("Landslide keeps susceptibility, exposure, hazard and risk apart", () => {
  const terms: Record<Locale, { susceptibility: RegExp; exposure: RegExp; hazard: RegExp; risk: RegExp }> = {
    en: { susceptibility: /susceptib/i, exposure: /expos/i, hazard: /hazard/i, risk: /\brisk/i },
    de: { susceptibility: /suszeptib/i, exposure: /exposition|exponiert/i, hazard: /gefährdung/i, risk: /risiko/i },
    it: { susceptibility: /suscettibil/i, exposure: /espost|esposizione/i, hazard: /pericolosità/i, risk: /rischio/i },
  };
  for (const locale of supportedLocales) {
    const term = terms[locale];
    const exposure = exposureCopy[locale];
    assert.match(sceneTitles[locale]["landslide-exposure"].title, term.susceptibility);
    assert.match(sceneTitles[locale]["landslide-exposure"].title, term.exposure);
    // Hazard and risk are named once, in the note, as what the project did not measure.
    for (const stop of exposure.stops) {
      assert.doesNotMatch(`${stop.name} ${stop.text}`, term.hazard, `${locale}: a step speaks of hazard`);
      assert.doesNotMatch(`${stop.name} ${stop.text}`, term.risk, `${locale}: a step speaks of risk`);
    }
    assert.match(exposure.note, term.hazard);
    assert.match(exposure.note, term.risk);
    for (const text of [...Object.values(exposure.labels), ...strings(layersCopy[locale]).filter((line) => line !== layersCopy[locale].note), ...strings(profileCopy[locale])]) {
      assert.doesNotMatch(text, term.hazard);
      assert.doesNotMatch(text, term.risk);
    }
  }
  // The test points found and missed make up all the landslide points, and the text names the same counts.
  for (const locale of supportedLocales) {
    const { split, counts, statement } = projectCaseStudies[locale].landslide.finding;
    assert.deepEqual(split?.map(({ value }) => value), [118, 195 - 118]);
    assert.equal(counts, undefined);
    for (const text of [statement, selectedWorkCopy[locale].projects.find(({ slug }) => slug === "landslide")?.finding ?? ""]) assert.match(text, /\b118\b.*\b195\b/);
  }
  // The score is an uncalibrated classifier output, not the probability of an event.
  const notProbability: Record<Locale, RegExp> = {
    en: /uncalibrated.*not a probability/i,
    de: /unkalibriert.*keine Wahrscheinlichkeit/i,
    it: /non calibrata.*Non è la probabilità/i,
  };
  for (const locale of supportedLocales) assert.match(layersCopy[locale].note, notProbability[locale]);
});

test("the Additional Work examples keep to what each project did", () => {
  for (const locale of supportedLocales) {
    const projects = Object.fromEntries(additionalWorkCopy[locale].projects.map((project) => [project.id, project]));
    // PoliYoga is a team project without a public repository: no link is invented for it.
    assert.equal(projects.poliyoga.href, undefined);
    assert.ok(projects.poliyoga.context && projects.poliyoga.context.length > 0);
    for (const id of ["landsat", "layeralterator", "classifier"]) assert.match(projects[id].href ?? "", /^https:\/\/github\.com\/AmirDonyadide\//);
    assert.match(reflowCopy[locale].note, /team|Team|gruppo/);
    assert.ok(!/https?:|www\./.test(strings(reflowCopy[locale]).join(" ")), "the invented page has no address");
    // The classifier example shows no prediction, probability or accuracy figure.
    const classifierText = [...classifierCopy[locale].stops.flatMap((stop) => [stop.name, stop.text]), ...Object.values(classifierCopy[locale].labels)].join(" ");
    assert.ok(!/\d|%/.test(classifierText), `${locale} classifier example shows a figure`);
    // The LayerAlterator note separates the drawing from what the tool's code does.
    assert.match(maskCopy[locale].note, /LayerAlterator/);
  }
  assert.deepEqual(reflowNames, { brand: "PoliYoga", classes: ["Flow", "Balance", "Restore"] });
});

test("the followed NDVI cell is printed with each language's decimal separator", () => {
  const printed = supportedLocales.map((locale) => [followedCell.nir, followedCell.red, followedIndex].map((value) => formatNumber(value, locale, 2)));
  assert.deepEqual(printed, [["0.54", "0.05", "0.83"], ["0,54", "0,05", "0,83"], ["0,54", "0,05", "0,83"]]);
  const filled = fillSceneCopy(ndviCopy.de, { nir: printed[1][0], red: printed[1][1], ndvi: printed[1][2] });
  assert.equal(filled.labels.worked, "(0,54 − 0,05) / (0,54 + 0,05) = 0,83");
  assert.ok(filled.stops[2].text.includes("= 0,83"));
});

test("case studies introduce their examples and no longer describe images that are gone", () => {
  const gone = /screenshot|bildschirmfoto|schermata|original image|originalbild|immagine originale|gallery|galerie|galleria|reconstruct|rekonstru|ricostru|lightbox/i;
  for (const locale of supportedLocales) {
    for (const slug of slugs) {
      const study = projectCaseStudies[locale][slug];
      assert.ok(study.examplesIntro.trim().length >= 60, `${locale} ${slug} examples intro`);
      if (locale !== "en") assert.notEqual(study.examplesIntro, projectCaseStudies.en[slug].examplesIntro);
      assert.doesNotMatch(JSON.stringify(study), gone, `${locale} ${slug}`);
      assert.ok(!("evidence" in study) && !("evidenceIntro" in study));
    }
    assert.doesNotMatch(JSON.stringify([caseStudyUiCopy[locale], selectedWorkCopy[locale], additionalWorkCopy[locale], seoContent[locale]]), gone, locale);
    for (const key of ["visualEvidence", "openImage", "sourceImageLink"]) assert.ok(!(key in caseStudyUiCopy[locale]), `${locale} still has ${key}`);
  }
});

test("the before-and-after figure is worded in every language and filled from its geometry", () => {
  const english = splitCopy.en;
  const keys = Object.keys(english);
  for (const locale of supportedLocales) {
    const copy = splitCopy[locale];
    sameMembers(Object.keys(copy), keys, `${locale}: keys of the before-and-after figure`);
    for (const [key, text] of Object.entries(copy)) {
      assert.ok(text.trim().length > 0, `${locale}.${key} is empty`);
      // The same placeholders as in English, and every one of them is filled.
      sameMembers([...slots(text)], [...slots(english[key as keyof typeof english])], `${locale}.${key} placeholders`);
      const filled = fillSplitText(text, { ...splitCounts, original: 62, generalized: 38 });
      assert.ok(!/[{}]/.test(filled), `${locale}.${key} keeps a placeholder: ${filled}`);
    }
    // The counts in the text are the counts of the drawing.
    assert.match(fillSplitText(copy.footprints, splitCounts), /13 → 8/);
    assert.match(fillSplitText(copy.corners, splitCounts), /118 → 46/);
    // It says that the buildings are invented and that this is not what the thesis produced.
    assert.match(copy.note, /invented|erfunden|inventat/i);
    assert.match(copy.note, /not output|kein Ergebnis|né un output/);
    assert.ok(sceneUiCopy[locale].dragHint.length > 0);
  }
  for (const locale of translations) {
    for (const [key, text] of Object.entries(splitCopy[locale])) {
      // "Original" is the same word in German.
      if (locale === "de" && key === "original") continue;
      assert.notEqual(text, english[key as keyof typeof english], `${locale}.${key} is still English`);
    }
    assert.notEqual(sceneUiCopy[locale].dragHint, sceneUiCopy.en.dragHint);
  }
  // Percent is set as each language sets it.
  assert.match(fillSplitText(splitCopy.de.sliderValue, { original: 62, generalized: 38 }), /62 %, generalisiert 38 %/);
  assert.match(fillSplitText(splitCopy.en.sliderValue, { original: 62, generalized: 38 }), /62%, generalized 38%/);
  assert.match(fillSplitText(splitCopy.it.sliderValue, { original: 62, generalized: 38 }), /62%, generalizzata 38%/);
});
