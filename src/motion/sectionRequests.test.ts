import assert from "node:assert/strict";
import { test } from "node:test";
import { createSectionRequests } from "./sectionRequests.ts";

const nothing = () => {};
const press = (key: string) => Object.assign(new Event("keydown"), { key });

function page() {
  const source = new EventTarget();
  const requests = createSectionRequests();
  const address = { hash: "" };
  const stop = requests.listen(source, () => address.hash);
  return { requests, stop, address, does: (event: string | Event) => source.dispatchEvent(typeof event === "string" ? new Event(event) : event) };
}

test("a section that was asked for early is handed over once", () => {
  const { requests } = page();
  requests.travel();
  requests.wait(nothing);
  assert.equal(requests.isWaiting(), true);
  assert.equal(requests.take(), nothing);
  assert.equal(requests.take(), null);
});

test("anything the visitor does next cancels the request", () => {
  for (const next of ["wheel", "touchmove", "pointerdown", "popstate", press("PageDown"), press("Tab")]) {
    const { requests, does } = page();
    requests.wait(() => assert.fail("it must not arrive"));
    does(next);
    assert.equal(requests.take(), null, typeof next === "string" ? next : (next as KeyboardEvent).key);
  }
});

test("a modifier key alone cancels nothing", () => {
  const { requests, does } = page();
  requests.wait(nothing);
  for (const key of ["Shift", "Control", "Alt", "Meta"]) does(press(key));
  assert.equal(requests.isWaiting(), true);
});

test("the newest request is the one that counts", () => {
  const { requests } = page();
  requests.wait(() => assert.fail("the first request must not arrive"));
  requests.travel();
  requests.wait(nothing);
  assert.equal(requests.take(), nothing);
});

test("the address and a remembered place count until the visitor goes elsewhere", () => {
  const scrolled = page();
  assert.equal(scrolled.requests.isUntouched(), true);
  scrolled.does(press("Tab"));
  assert.equal(scrolled.requests.isUntouched(), true, "Tab does not scroll");
  scrolled.does("wheel");
  assert.equal(scrolled.requests.isUntouched(), false);
  assert.equal(scrolled.requests.isWhereItOpened(), true, "a reload still returns to the place it left");

  const travelled = page();
  travelled.does("popstate");
  assert.equal(travelled.requests.isUntouched(), false);
  assert.equal(travelled.requests.isWhereItOpened(), false);
});

test("a step through the history to a section that is not there yet still leads to it", () => {
  const { requests, address, does } = page();
  requests.travel();
  does("wheel");
  address.hash = "#contact";
  does("popstate");
  assert.equal(requests.isUntouched(), true);
  does("wheel");
  assert.equal(requests.isUntouched(), false, "but not once the visitor scrolls on");
});

test("the space bar on a button is no scroll", () => {
  const on = (target: object) => {
    const { requests } = page();
    const source = Object.assign(new EventTarget(), target);
    requests.listen(source, () => "");
    source.dispatchEvent(press(" "));
    return requests.isUntouched();
  };
  assert.equal(on({ closest: () => ({}) }), true);
  assert.equal(on({ closest: () => null }), false);
});

test("nothing is followed once the page has stopped listening", () => {
  const { requests, stop, does } = page();
  stop();
  requests.wait(nothing);
  does("wheel");
  assert.equal(requests.isWaiting(), true);
});
