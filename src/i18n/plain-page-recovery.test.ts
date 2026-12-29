import assert from "node:assert/strict";
import { test } from "node:test";
import { contentOf, createPlainPages, languageOf } from "../components/recovery/plainPages.ts";
import type { Locale } from "../sections/Hero/hero.types.ts";

type Page = Pick<Element, "getAttribute" | "hasAttribute" | "querySelectorAll">;

/** As much of an element as the recovery needs. Taking a section out of it would leave it empty. */
function plainPage(language: string, isEveryLanguage = false): Page {
  const sections = ["work", "projects"].map((id) => ({ cloneNode: () => ({ copyOf: `${language} ${id}` }) }));
  return { getAttribute: () => language, hasAttribute: () => isEveryLanguage, querySelectorAll: () => sections } as unknown as Page;
}
const wait = (milliseconds: number) => new Promise<void>((resolve) => { setTimeout(resolve, milliseconds); });

/** A visit that began with a page, and what it has shown since: the language, with a question mark for a stand-in. */
function visit(first: Page, answer: (language: Locale) => Promise<Page | null>, patience = 1000) {
  const asked: Locale[] = [];
  const shown: string[] = [];
  const pages = createPlainPages((language) => {
    asked.push(language);
    return answer(language);
  }, patience);
  pages.keep(first);
  return { asked, shown, show: (language: Locale) => pages.show(language, (page, isStandIn) => shown.push(languageOf(page) + (isStandIn ? "?" : ""))) };
}

test("a page that fails in the language it came in is shown at once, without a request", () => {
  const { asked, shown, show } = visit(plainPage("de"), async () => null);
  show("de");
  assert.deepEqual([shown, asked], [["de"], []]);
});

test("after a change of language the content is asked for in that language, once, and English never passes for it", async () => {
  const { asked, shown, show } = visit(plainPage("en"), async (language) => plainPage(language));
  show("de");
  assert.deepEqual(shown, [], "nothing is shown before the answer");
  await wait(5);
  show("en");
  show("de");
  assert.deepEqual([shown, asked], [["de", "en", "de"], ["de"]]);
});

test("without a connection, or with a page in the wrong language, the first page stands in as what it is", async () => {
  const answers = [async () => Promise.reject(new TypeError("offline")), async () => null, async () => plainPage("en")];
  const visits = answers.map((answer) => visit(plainPage("en"), answer));
  visits.forEach(({ show }) => show("it"));
  await wait(5);
  assert.deepEqual(visits.map(({ shown }) => shown), [["en?"], ["en?"], ["en?"]]);
});

test("a slow answer still replaces the page that stood in for it, but not after another change of language", async () => {
  const slow = (language: Locale) => wait(40).then(() => plainPage(language));
  const [patient, moved] = [visit(plainPage("en"), slow, 10), visit(plainPage("en"), slow, 10)];
  patient.show("de");
  const stop = moved.show("de");
  stop();
  moved.show("en");
  await wait(80);
  assert.deepEqual([patient.shown, moved.shown], [["en?", "de"], ["en"]]);
});

test("the missing page speaks every language and waits for nothing", () => {
  const { asked, shown, show } = visit(plainPage("en", true), async () => null);
  show("it");
  assert.deepEqual([shown, asked], [["en"], []]);
});

test("the content can be shown again and again", () => {
  const page = plainPage("en");
  const copies = [1, 2, 3].map(() => contentOf(page, "sections"));
  for (const copy of copies) assert.deepEqual(copy, [{ copyOf: "en work" }, { copyOf: "en projects" }]);
  assert.notEqual(copies[0][0], copies[1][0]);
});
