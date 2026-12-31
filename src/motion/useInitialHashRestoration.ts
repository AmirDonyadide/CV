import { hashTargetId } from "./hashTarget";
import { useLayoutEffect } from "react";
import { loadGsap } from "./loadGsap";
import { resolveRestoredScroll, restoresPreviousPosition } from "./scrollMemory";
import { sectionRequests } from "./sectionRequests";

const STORAGE_PREFIX = "portfolio:hash-scroll:";

/** Where an offset is kept. The short plain page (see PageBoundary.tsx) has places of its own: they mean nothing in the designed one. */
function storageKey(locationKey: string) {
  return `${STORAGE_PREFIX}${document.querySelector("main .plain") ? "plain:" : ""}${window.location.pathname}${locationKey}`;
}

function readStoredScroll(locationKey: string) {
  try {
    const storedValue = window.sessionStorage.getItem(storageKey(locationKey));
    if (storedValue === null) return null;

    const value = Number(storedValue);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

function storeCurrentScroll() {
  try {
    const locationKey = window.location.hash || "#document";
    window.sessionStorage.setItem(storageKey(locationKey), String(window.scrollY));
  } catch {
    // Scroll restoration remains functional at the section start when storage is unavailable.
  }
}

function isHistoryRestoration() {
  const entry = window.performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;
  return restoresPreviousPosition(entry?.type);
}

function waitForHeroLayout(signal: AbortSignal) {
  if (signal.aborted) return Promise.resolve();

  const hero = document.getElementById("hero");
  if (!hero || hero.dataset.motionMode) return Promise.resolve();

  return new Promise<void>((resolve) => {
    const finish = () => {
      observer.disconnect();
      signal.removeEventListener("abort", finish);
      resolve();
    };
    const observer = new MutationObserver(() => {
      if (hero.dataset.motionMode) finish();
    });

    observer.observe(hero, { attributes: true, attributeFilter: ["data-motion-mode"] });
    signal.addEventListener("abort", finish, { once: true });
  });
}

export function useInitialHashRestoration() {
  useLayoutEffect(() => {
    const initialHash = window.location.hash;
    const targetId = hashTargetId(initialHash);
    const locationKey = initialHash || "#document";
    // Reloads and Back/Forward (for example returning from a case study when the
    // page is not served from the back/forward cache) resume where the visitor was.
    const storedScroll = isHistoryRestoration() ? readStoredScroll(locationKey) : null;
    // The sections can come late. By then the visitor may have gone somewhere else in the page, or begun to
    // scroll through it: what the page was opened at no longer counts, but a section they asked for does.
    const mayRestore = () => storedScroll === null ? Boolean(targetId) && sectionRequests.isUntouched() : sectionRequests.isWhereItOpened();
    const shouldRestore = mayRestore();
    const previousRestorationMode = window.history.scrollRestoration;
    const abortController = new AbortController();
    let active = true;
    let firstFrame: number | undefined;
    let secondFrame: number | undefined;

    window.addEventListener("pagehide", storeCurrentScroll);

    if (shouldRestore || sectionRequests.isWaiting()) {
      if (shouldRestore) window.history.scrollRestoration = "manual";

      const restoreAfterLayout = async () => {
        await document.fonts.ready;
        await waitForHeroLayout(abortController.signal);
        if (!active) return;

        const { ScrollTrigger } = await loadGsap();
        if (!active) return;

        ScrollTrigger.refresh();
        const restore = () => {
          if (!active || !mayRestore()) return;

          const target = targetId ? document.getElementById(targetId) : null;
          if (targetId && !target && storedScroll === null) return;

          // The name stands in the hero's pinned part: it is reached where "Skip to main content" leads, at the sequence's end.
          const holding = target?.closest("#hero") ? ScrollTrigger.getAll().find((trigger) => trigger.pin?.contains(target)) : undefined;
          window.scrollTo({
            top: resolveRestoredScroll({
              storedScroll,
              targetTop: holding ? holding.end - 1 : target ? target.getBoundingClientRect().top + window.scrollY - (Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0) : null,
              maximumScroll: document.documentElement.scrollHeight - window.innerHeight,
            }),
            behavior: "auto",
          });
          ScrollTrigger.update();
        };

        firstFrame = window.requestAnimationFrame(() => {
          restore();
          secondFrame = window.requestAnimationFrame(() => {
            restore();
            // By now the page has its full height, so the way to a section that was asked for early is right to the end.
            if (active) sectionRequests.take()?.();
            // Hand later same-page Back/Forward steps back to the browser.
            if (active) window.history.scrollRestoration = previousRestorationMode;
          });
        });
      };

      void restoreAfterLayout();
    }

    return () => {
      active = false;
      abortController.abort();
      if (shouldRestore) window.history.scrollRestoration = previousRestorationMode;
      window.removeEventListener("pagehide", storeCurrentScroll);
      if (firstFrame !== undefined) window.cancelAnimationFrame(firstFrame);
      if (secondFrame !== undefined) window.cancelAnimationFrame(secondFrame);
    };
  }, []);
}
