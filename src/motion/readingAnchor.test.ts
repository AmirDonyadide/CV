import assert from "node:assert/strict";
import { test } from "node:test";
import { pickReadingAnchor, readingAnchorOffset, type BlockEdges } from "./readingAnchor.ts";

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

test("a longer translation above the anchor is scrolled away again", () => {
  const english = [block(-900), block(-760), block(-40), block(96)];
  const anchor = pickReadingAnchor(english);
  assert.ok(anchor);

  // German pushes everything from the third block on down by 239px.
  const german = [block(-900), block(-760, 359), block(199), block(335)];
  assert.equal(readingAnchorOffset(anchor, german), 239);
  assert.equal(readingAnchorOffset(anchor, english), 0);
});

test("a missing or hidden block leaves the scroll position alone", () => {
  const anchor = { index: 3, top: 12 };
  assert.equal(readingAnchorOffset(anchor, [block(0)]), 0);
  assert.equal(readingAnchorOffset(anchor, [block(0), block(1), block(2), hidden]), 0);
});
