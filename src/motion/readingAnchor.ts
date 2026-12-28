/** Top and bottom edges of a text block, in viewport pixels. */
export interface BlockEdges {
  top: number;
  bottom: number;
}

/** On which side of the stretch in which a block is held in place something stands that moves with the page. */
export type HoldSide = "before" | "after";

/** The block a reader was looking at, and where it sat in the viewport. */
export interface ReadingAnchor {
  index: number;
  top: number;
  /** Set for a block that is held for a while as the page scrolls: it stood on this side of its hold. */
  side?: HoldSide;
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
