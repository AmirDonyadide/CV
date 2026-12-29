import type { Locale } from "../sections/Hero/hero.types.ts";
import { localeFromPath } from "./routing.ts";

type EventSource = Pick<EventTarget, "addEventListener" | "removeEventListener">;

interface EntryLanguageOptions {
  source: EventSource;
  /** The language that is on the page. */
  locale: Locale;
  path: () => string;
  /** The page is on its way to another entry: what was still being done for the one before no longer counts. */
  onLeave: () => void;
  /** The entry is in another language than the page. Its scroll position stands by now. */
  onArrive: (locale: Locale) => void;
  requestFrame?: (callback: () => void) => number;
  cancelFrame?: (handle: number) => void;
}

/**
 * Back and Forward: the address they lead to says which language the page has there. The browser puts
 * the entry's scroll position back as well, some before this event and some after it, but by the next
 * frame it stands. Only then is the language changed, so the position can be read first. Returns the
 * way to stop.
 */
export function followEntryLanguage({
  source, locale, path, onLeave, onArrive,
  requestFrame = (callback) => window.requestAnimationFrame(callback),
  cancelFrame = (handle) => window.cancelAnimationFrame(handle),
}: EntryLanguageOptions): () => void {
  let frame: number | null = null;
  const cancel = () => {
    if (frame !== null) cancelFrame(frame);
    frame = null;
  };
  const follow = () => {
    onLeave();
    cancel();
    frame = requestFrame(() => {
      frame = null;
      const entryLocale = localeFromPath(path());
      if (entryLocale !== locale) onArrive(entryLocale);
    });
  };
  source.addEventListener("popstate", follow);
  return () => {
    cancel();
    source.removeEventListener("popstate", follow);
  };
}
