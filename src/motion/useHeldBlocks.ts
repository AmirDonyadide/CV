import { useLayoutEffect } from "react";
import { requestScrollRefresh } from "./scrollRefresh";
import { fitsWindow } from "./scrollTrack";
import { smallViewportHeight } from "./viewportHeight";

interface HeldBlockOptions {
  /** Measures and marks the blocks only while this is true. */
  enabled: boolean;
  /** Pixels a held block keeps clear at the top of the window (a fixed header). */
  least?: number;
  /**
   * Selects, inside a block, the last part that has to stay in view while the block is held.
   * A block that is taller than the window is then held by its top, down to that part, and the
   * rest of it continues below the window like any long text.
   */
  essential?: string;
  /** Runs the measurement again when it changes: the blocks themselves were replaced. */
  key?: string;
}

/**
 * Marks the blocks inside `root` that can be held in view while the page
 * scrolls past them. A block that fits the window gets `data-held="true"` and
 * its height as `--held-height`, which a stylesheet uses to centre it. A block
 * whose essential part fits is held as well, by its top: `--held-height` is
 * then the height of the window. Any other block is left in the flow of the page.
 */
export function useHeldBlocks(
  root: React.RefObject<HTMLElement | null>,
  selector: string,
  { enabled, least = 0, essential, key = "" }: HeldBlockOptions,
) {
  useLayoutEffect(() => {
    const element = root.current;
    if (!element || !enabled) return;

    const blocks = Array.from(element.querySelectorAll<HTMLElement>(selector));
    const measure = () => {
      const room = smallViewportHeight() - least;
      let changed = false;
      for (const block of blocks) {
        const whole = fitsWindow(block.offsetHeight, room, 12);
        const part = essential ? block.querySelector(essential) : null;
        const upper = part ? part.getBoundingClientRect().bottom - block.getBoundingClientRect().top : block.offsetHeight;
        const height = whole ? `${block.offsetHeight}px` : "100svh";
        const held = String(whole || fitsWindow(upper, room, 12));
        if (block.style.getPropertyValue("--held-height") === height && block.dataset.held === held) continue;
        block.style.setProperty("--held-height", height);
        block.dataset.held = held;
        changed = true;
      }
      if (changed) requestScrollRefresh();
    };
    measure();
    const observer = new ResizeObserver(measure);
    blocks.forEach((block) => observer.observe(block));
    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      for (const block of blocks) {
        delete block.dataset.held;
        block.style.removeProperty("--held-height");
      }
      requestScrollRefresh();
    };
  }, [root, selector, enabled, least, essential, key]);
}
