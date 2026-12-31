import { useLayoutEffect, type MouseEvent } from "react";
import { sceneScrollDriverFor } from "../scenes/sceneControllers";
import { hashTargetId } from "./hashTarget";
import { REDUCED_MOTION_QUERY } from "./layoutMode";
import { goToPlace, keepReadingPlace } from "./placeKeeper";
import { openingMove, placeInState, stateWithPlace, stateWithoutPlace, type SavedPlace } from "./readingPlace";
import { restoresPreviousPosition } from "./scrollMemory";

/** Milliseconds for which a page that has just opened is kept at its place while its examples load. */
const SETTLE_TIME = 4000;

/**
 * Takes the page to a section or an example. An example that scroll drives is
 * reached at the start of its own stretch of scroll, where it shows its first
 * step; everything else is scrolled into view.
 */
export function goToTarget(target: HTMLElement, behavior: ScrollBehavior) {
  const driver = sceneScrollDriverFor(target);
  if (driver) driver.scrollToProgress(0, behavior);
  else target.scrollIntoView({ behavior });
}

/**
 * Follows a link to a part of the same page. A new history entry is made for it: the place noted in the
 * one before stays with that one, and Back leads there. A link to the part the address names already makes
 * none, as in the browser. A modified click opens the link elsewhere and is left to the browser.
 */
export function followPageLink(event: MouseEvent<HTMLAnchorElement>, id: string) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = document.getElementById(id);
  if (!target) return;
  event.preventDefault();
  if (hashTargetId(window.location.hash) !== id) window.history.pushState(stateWithoutPlace(window.history.state), "", `#${id}`);
  goToTarget(target, window.matchMedia(REDUCED_MOTION_QUERY).matches ? "auto" : "smooth");
  // As with a link the browser follows itself, the keyboard goes on from there.
  target.focus({ preventScroll: true });
}

function returningVisit(): boolean {
  const entry = window.performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  return restoresPreviousPosition(entry?.type);
}

/** Notes the reader's place in the page's own history entry. */
function keepInHistory(place: SavedPlace) {
  try {
    window.history.replaceState(stateWithPlace(window.history.state, place), "");
  } catch {
    // A browser that refuses the note (some limit how often a page may write to its history)
    // leaves the entry as it was: the visit then resumes at the place noted before.
  }
}

/**
 * Opens a page about the projects where its visitor expects it, and keeps note of where
 * they are while they read.
 *
 * The page is rendered after the document has loaded, so the browser can
 * neither follow a link to one of its parts nor put a returning reader back:
 * both are done here. A reload, Back or Forward resumes at the place noted in
 * that history entry (the text block the reader was on, or the example that
 * was playing at the progress it had); any other visit goes to the part its
 * address names, or stays at the top. The examples above that place are still
 * loading and settle into their heights, so the page is kept there until it
 * has settled or the visitor moves it: from then on it is theirs.
 *
 * The place is noted in the entry's own state once the page has stopped
 * moving, never while it scrolls, and adds no history entry. It is not noted
 * again while the page is being left: a page that writes to its history then
 * loses its place in the browser's back/forward cache, which brings a reader
 * back faster and more exactly than anything done here.
 */
export function usePagePlace(articleRef: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const article = articleRef.current;
    if (!article) return;

    const keeper = keepReadingPlace(article, keepInHistory);
    const place = returningVisit() ? placeInState(window.history.state) : null;
    const target = document.getElementById(hashTargetId(window.location.hash));
    const move = openingMove({ place, hasTarget: Boolean(target) });
    let giveBack = () => {};

    if (move === "place" && place) {
      // The browser's own attempt would run against a page that has not been rendered yet.
      const restoration = window.history.scrollRestoration;
      window.history.scrollRestoration = "manual";
      keeper.settle(() => goToPlace(article, place), SETTLE_TIME);
      // Later steps through this page's own history entries are the browser's again. The setting belongs to
      // the entry it is made in, so it is given back as soon as the browser has stopped trying, and not when
      // the page has settled: by then the visitor may have stepped to another entry.
      giveBack = () => window.requestAnimationFrame(() => {
        window.history.scrollRestoration = restoration;
      });
      if (document.readyState === "complete") giveBack();
      else window.addEventListener("load", giveBack, { once: true });
    } else if (move === "target" && target) {
      keeper.settle(() => goToTarget(target, "auto"), SETTLE_TIME);
    }

    return () => {
      window.removeEventListener("load", giveBack);
      keeper.stop();
    };
  }, [articleRef]);
}
