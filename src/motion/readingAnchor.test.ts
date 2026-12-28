import assert from "node:assert/strict";
import { test } from "node:test";
import { pickReadingAnchor, type BlockEdges } from "./readingAnchor.ts";

const block = (top: number, height = 120): BlockEdges => ({ top, bottom: top + height });
const hidden: BlockEdges = { top: 0, bottom: 0 };

test("the anchor is the block nearest the top edge that is still on screen", () => {
  const blocks = [block(-900), block(-760), block(-40), block(96), block(240)];
  assert.deepEqual(pickReadingAnchor(blocks), { index: 2, top: -40 });
});

test("blocks above the viewport and hidden blocks are never the anchor", () => {
  assert.deepEqual(pickReadingAnchor([block(-500), hidden, block(310)]), { index: 2, top: 310 });
  assert.equal(pickReadingAnchor([block(-500), hidden]), null);
});
