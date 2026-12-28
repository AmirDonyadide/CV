/**
 * Whether an element moves with the page when it scrolls. Content that is held
 * in place does not, so it cannot mark the reader's place. A sticky block
 * counts only while it is held: before it reaches the place it stays at, and
 * after it is let go, it scrolls like any other.
 */
export function scrollsWithPage(element: Element): boolean {
  for (let node: Element | null = element; node && node.tagName !== "MAIN"; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (style.position === "fixed") return false;
    if (style.position === "sticky" && Math.abs(node.getBoundingClientRect().top - (Number.parseFloat(style.top) || 0)) < 1) return false;
  }
  return true;
}
