/**
 * The id a location hash points at, or an empty string. A hash that is not
 * valid percent-encoding (a stray "%", for example) names nothing; decoding it
 * must not take the page down.
 */
export function hashTargetId(hash: string): string {
  try {
    return decodeURIComponent(hash.replace(/^#/, ""));
  } catch {
    return "";
  }
}
