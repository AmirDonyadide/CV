import assert from "node:assert/strict";
import { test } from "node:test";
import { hashTargetId } from "./hashTarget.ts";

test("a location hash names the element it points at", () => {
  assert.equal(hashTargetId("#scene-se4g-indicator"), "scene-se4g-indicator");
  assert.equal(hashTargetId("#method-title"), "method-title");
  assert.equal(hashTargetId("#%C3%BCbersicht"), "übersicht");
  assert.equal(hashTargetId(""), "");
  assert.equal(hashTargetId("#"), "");
});

test("a hash that cannot be decoded names nothing instead of throwing", () => {
  assert.equal(hashTargetId("#%"), "");
  assert.equal(hashTargetId("#scene-%E0%A4%A"), "");
});
