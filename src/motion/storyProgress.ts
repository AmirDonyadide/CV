/**
 * Which project story the reading line is in. `starts` are the page offsets of
 * the stories, in order; the line belongs to the last story that starts above it.
 */
export function activeStoryIndex(readingLine: number, starts: readonly number[]): number {
  for (let index = starts.length - 1; index >= 0; index -= 1) {
    if (readingLine >= starts[index]) return index;
  }
  return 0;
}

/**
 * How far the reading line is through one story, from 0 at its start to 1 at
 * the start of the next one (`end`). It is independent of which story is
 * active: a scene can be driven by it on every scroll update, whether or not
 * the active story changed.
 */
export function storyProgress(readingLine: number, start: number, end: number): number {
  if (!(end > start)) return 0;
  return Math.min(1, Math.max(0, (readingLine - start) / (end - start)));
}
