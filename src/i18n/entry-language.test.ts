import assert from "node:assert/strict";
import { test } from "node:test";
import type { Locale } from "../sections/Hero/hero.types.ts";
import { followEntryLanguage } from "./entryLanguage.ts";

/** A page in a language whose visitor steps through the history. Frames pass when they are asked to. */
function page(locale: Locale) {
  const source = new EventTarget();
  const log: string[] = [];
  const frames = new Map<number, () => void>();
  let path = "/";
  const stop = followEntryLanguage({
    source, locale, path: () => path,
    onLeave: () => log.push("leave"),
    onArrive: (entry) => log.push(entry),
    requestFrame: (callback) => {
      frames.set(frames.size + 1, callback);
      return frames.size;
    },
    cancelFrame: (handle) => frames.set(handle, () => {}),
  });
  return {
    log, stop,
    step(to: string) {
      path = to;
      source.dispatchEvent(new Event("popstate"));
    },
    frame: () => [...frames.values()].forEach((callback) => callback()),
  };
}

test("Back and Forward take the language of the address, one frame later", () => {
  const german = page("de");
  german.step("/");
  assert.deepEqual(german.log, ["leave"], "the browser may still be putting the scroll position back");
  german.frame();
  assert.deepEqual(german.log, ["leave", "en"]);

  const english = page("en");
  english.step("/it/cv/");
  english.frame();
  assert.deepEqual(english.log, ["leave", "it"]);
});

test("a step within one language changes nothing but ends what was under way", () => {
  const { log, step, frame } = page("de");
  step("/de/projects/se4g/");
  frame();
  assert.deepEqual(log, ["leave"]);
});

test("of several quick steps the last address counts, and none after the page has stopped following", () => {
  const quick = page("de");
  quick.step("/");
  quick.step("/it/");
  quick.frame();
  assert.deepEqual(quick.log, ["leave", "leave", "it"]);

  const stopped = page("de");
  stopped.step("/");
  stopped.stop();
  stopped.frame();
  stopped.step("/it/");
  stopped.frame();
  assert.deepEqual(stopped.log, ["leave"]);
});
