/** What a part of the template becomes. The function gets the part and its groups, as `String.replace` gives them. */
export type Replacement = readonly [part: RegExp, by: (part: string, ...groups: string[]) => string, times?: number];

/**
 * Replaces a part of index.html. The build stops if the part is not there exactly as often as it should
 * be: a changed template would otherwise go out with the wrong language, a second first screen or no text.
 */
export function replaceParts(html: string, part: RegExp, by: Replacement[1], times = 1): string {
  let found = 0;
  const result = html.replace(part, (match: string, ...groups: string[]) => {
    found += 1;
    return by(match, ...groups);
  });
  if (found !== times) throw new Error(`index.html should have ${times} × ${part.source}, but has ${found}.`);
  return result;
}
