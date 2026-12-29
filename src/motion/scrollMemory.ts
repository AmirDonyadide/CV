/**
 * Navigation types for which the browser is expected to bring the visitor back
 * to where they were: a reload, or Back/Forward from another page.
 */
export function restoresPreviousPosition(navigationType: string | undefined): boolean {
  return navigationType === "reload" || navigationType === "back_forward";
}

export interface RestoredScrollInput {
  /** Position remembered for this URL, when the navigation restores history. */
  storedScroll: number | null;
  /** Top of the section named by the URL hash, when there is one. */
  targetTop: number | null;
  /** Largest scroll offset the document currently allows. */
  maximumScroll: number;
}

/**
 * A remembered position wins over the hash target: the hash only records the
 * last section jump, while the remembered offset is where the visitor actually was.
 */
export function resolveRestoredScroll({ storedScroll, targetTop, maximumScroll }: RestoredScrollInput): number {
  const requested = storedScroll ?? targetTop ?? 0;
  return Math.min(Math.max(0, requested), Math.max(0, maximumScroll));
}

/**
 * The offset to set again when a step through the history also changes the language. The browser puts
 * the entry's offset back on a page that still has the other language's length. If that page was too
 * short for it, the offset was cut off at its end: the entry then stood a little further down. One more
 * window leads to the end of its own page, and not to the end of one whose sections are yet to come.
 */
export function entryScroll(restored: number, pageHeight: number, windowHeight: number): number {
  return restored > 0 && restored >= pageHeight - windowHeight - 1 ? restored + windowHeight : restored;
}

/**
 * Section jumps add a history entry so Back returns to the previous position
 * instead of leaving the site; repeating the current hash does not stack entries.
 */
export function historyMethodForHash(currentHash: string, nextHash: string): "push" | "replace" {
  return currentHash === nextHash ? "replace" : "push";
}
