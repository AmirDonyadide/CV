/** Top and bottom edges of a text block, in viewport pixels. */
export interface BlockEdges {
  top: number;
  bottom: number;
}

/** The block a reader was looking at, and where it sat in the viewport. */
export interface ReadingAnchor {
  index: number;
  top: number;
}

const isRendered = ({ top, bottom }: BlockEdges) => bottom > top;

/**
 * Picks the rendered block whose top edge is nearest the top of the viewport,
 * ignoring blocks that have already scrolled out above it.
 * Translations differ in length, so this block, not the scroll offset, marks the reader's place.
 */
export function pickReadingAnchor(blocks: ReadonlyArray<BlockEdges>): ReadingAnchor | null {
  let anchor: ReadingAnchor | null = null;

  blocks.forEach((block, index) => {
    if (!isRendered(block) || block.bottom <= 0) return;
    if (anchor === null || Math.abs(block.top) < Math.abs(anchor.top)) {
      anchor = { index, top: block.top };
    }
  });

  return anchor;
}

/** Scroll distance that returns the anchored block to its earlier position. */
export function readingAnchorOffset(anchor: ReadingAnchor, blocks: ReadonlyArray<BlockEdges>): number {
  const block = blocks[anchor.index];
  return block && isRendered(block) ? block.top - anchor.top : 0;
}

/**
 * The same anchor after the page's blocks were listed again. `index` is where
 * the anchored block is now, or -1 when it is no longer on the page; then the
 * earlier position in the list is the best guess left.
 * An illustration that loads between the two listings brings blocks of its
 * own, so a position in the list alone would point at another block.
 */
export function movedReadingAnchor(anchor: ReadingAnchor, index: number): ReadingAnchor {
  return index >= 0 ? { ...anchor, index } : anchor;
}
