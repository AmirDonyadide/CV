import assert from "node:assert/strict";
import { test } from "node:test";
import { activeSectionTarget, nextSiteHeaderState, type SiteHeaderState } from "./siteHeaderState.ts";

const HERO_EXIT = 3240;
const atTop: SiteHeaderState = { pastHero: false, hidden: false, anchorY: 0 };
const sample = (scrollY: number, held = false) => ({ scrollY, heroExit: HERO_EXIT, held });
const scrollThrough = (start: SiteHeaderState, positions: number[], held = false) =>
  positions.reduce((state, scrollY) => nextSiteHeaderState(state, sample(scrollY, held)), start);

test("the header stays visible and transparent for the whole hero sequence", () => {
  for (const scrollY of [0, 400, 1600, HERO_EXIT]) {
    const state = scrollThrough(atTop, [scrollY]);
    assert.equal(state.pastHero, false);
    assert.equal(state.hidden, false);
  }
});

test("leaving the hero downwards hides the header", () => {
  const state = scrollThrough(atTop, [3000, HERO_EXIT + 40]);
  assert.deepEqual({ pastHero: state.pastHero, hidden: state.hidden }, { pastHero: true, hidden: true });
});

test("scrolling up past the hero brings the header back, scrolling down hides it again", () => {
  const reading = scrollThrough(atTop, [3000, 5000, 6000]);
  assert.equal(reading.hidden, true);

  const lookingForNavigation = nextSiteHeaderState(reading, sample(5960));
  assert.equal(lookingForNavigation.hidden, false);
  assert.equal(lookingForNavigation.pastHero, true);

  assert.equal(nextSiteHeaderState(lookingForNavigation, sample(6100)).hidden, true);
});

test("slow scrolling still registers a direction once it adds up", () => {
  const reading = scrollThrough(atTop, [3000, 6000]);
  const creepingUp = scrollThrough(reading, [5998, 5996, 5994]);
  assert.equal(creepingUp.hidden, true, "sub-threshold movement must not flicker the header");
  assert.equal(scrollThrough(creepingUp, [5992]).hidden, false);
});

test("a deep link or restored position past the hero starts with the header out of the way", () => {
  const restored = nextSiteHeaderState({ pastHero: false, hidden: false, anchorY: 0 }, sample(8670));
  assert.deepEqual({ pastHero: restored.pastHero, hidden: restored.hidden }, { pastHero: true, hidden: true });
});

test("a navigation jump keeps the header hidden on arrival, even when it travels upwards", () => {
  const atContact = scrollThrough(atTop, [3000, 12452]);
  const jumpingUp = scrollThrough(atContact, [11000, 9000, 5382], true);
  assert.equal(jumpingUp.hidden, true);

  assert.equal(nextSiteHeaderState(jumpingUp, sample(5300)).hidden, false, "released once the visitor scrolls up");
});

test("returning into the hero always shows the header, including during a held jump", () => {
  const atContact = scrollThrough(atTop, [3000, 12452]);
  assert.equal(scrollThrough(atContact, [6000, 0], true).hidden, false);
});

test("a static hero (reduced motion) is left as soon as the page scrolls", () => {
  const state = nextSiteHeaderState(atTop, { scrollY: 120, heroExit: 0, held: false });
  assert.deepEqual({ pastHero: state.pastHero, hidden: state.hidden }, { pastHero: true, hidden: true });
});

test("the current section is the last one whose top edge passed the probe line", () => {
  const sections = [
    { target: "projects", top: -3300 },
    { target: "projects", top: -900 },
    { target: "experience", top: 120 },
    { target: "journey", top: 2100 },
  ] as const;

  assert.equal(activeSectionTarget(sections, 360), "experience");
  assert.equal(activeSectionTarget(sections, 100), "projects");
  assert.equal(activeSectionTarget([{ target: "projects", top: 5382 }], 360), null);
  assert.equal(activeSectionTarget([], 360), null);
});
