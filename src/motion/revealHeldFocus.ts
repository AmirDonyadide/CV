/** Pixels the page is scrolled on at least in one try: a hold is passed in steps of a few lines. */
const LEAST_STEP = 48;

/**
 * Brings `element` into the window by scrolling the page, when the browser
 * cannot: a control inside a block that is held in view (a sticky block) stays
 * where it is while the page scrolls through the hold, so the scroll the
 * browser makes for a focused control does not reach it. The page is scrolled
 * on, in one go, until the block is let go and the control stands `margin`
 * pixels above the lower edge of the window. Does nothing for a control that
 * is not cut off by that edge. Returns true if it brought the control in.
 */
export function revealBelowFold(element: Element, margin: number): boolean {
  if (element.getBoundingClientRect().bottom <= window.innerHeight + 0.5) return false;
  const start = window.scrollY;
  // No hold is longer than a few windows. Past that the control does not move with the page at all.
  const limit = start + window.innerHeight * 4;
  while (window.scrollY < limit) {
    const hidden = element.getBoundingClientRect().bottom + margin - window.innerHeight;
    if (hidden <= 0.5) return true;
    const before = window.scrollY;
    window.scrollBy({ top: Math.max(hidden, LEAST_STEP), behavior: "auto" });
    // The end of the page.
    if (window.scrollY === before) return before !== start;
  }
  window.scrollTo({ top: start, behavior: "auto" });
  return false;
}

/** Whether the focus was moved with the keyboard. A browser that cannot tell is taken to mean yes. */
function focusedByKeyboard(element: Element): boolean {
  try {
    return element.matches(":focus-visible");
  } catch {
    return true;
  }
}

/**
 * Keeps keyboard focus in view inside `root`, for controls of blocks that are
 * held while the page scrolls (see `revealBelowFold`). The browser scrolls for
 * the focused control first; what it could not reach is made up for on the
 * next frame. A control that takes the focus from a pointer is left alone: it
 * is being clicked, and the page must not move under the pointer. Returns a
 * function that stops it.
 */
export function watchHeldFocus(root: HTMLElement): () => void {
  let frame = 0;
  const onFocus = (event: FocusEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !focusedByKeyboard(target)) return;
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(() => {
      if (document.activeElement !== target) return;
      revealBelowFold(target, Math.min(96, window.innerHeight * 0.15));
    });
  };
  root.addEventListener("focusin", onFocus);

  return () => {
    window.cancelAnimationFrame(frame);
    root.removeEventListener("focusin", onFocus);
  };
}
