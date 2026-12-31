import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { PageBoundary } from "./components/recovery/PageBoundary";
import { followEntryLanguage } from "./i18n/entryLanguage";
import { localeFromPath, localizedPath, routePathFromLocalized } from "./i18n/routing";
import { hashTargetId } from "./motion/hashTarget";
import { loadGsap } from "./motion/loadGsap";
import { goToPlace, keepReadingPlace, notePlace, returnToPlace } from "./motion/placeKeeper";
import { LAYOUT_SWITCH_ROUTES, type SavedPlace } from "./motion/readingPlace";
import { entryScroll } from "./motion/scrollMemory";
import { playingScene } from "./scenes/sceneControllers";
import { applySeo } from "./seo/applySeo";
import { projectSlugFromRoute } from "./seo/seo.data";
import { HeroStory } from "./sections/Hero/HeroStory";
import type { Locale } from "./sections/Hero/hero.types";

// One request for both callers: a second import of its own would not wait for the sections' stylesheet.
let homePage: Promise<typeof import("./HomePage")> | undefined;
const loadHomePage = () => (homePage ??= import("./HomePage"));
const HomePage = lazy(loadHomePage);
// The homepage's sections are asked for as soon as this script runs, not once React has drawn the hero.
// A failure is reported where the page is rendered.
if (routePathFromLocalized(window.location.pathname) === "/") loadHomePage().catch(() => undefined);
const QuickCV = lazy(() =>
  import("./sections/QuickCV/QuickCV").then((module) => ({
    default: module.QuickCV,
  })),
);
const ProjectCaseStudy = lazy(async () => {
  const module = await import("./sections/ProjectCaseStudy/ProjectCaseStudy");
  // A case study opens on its first example. That drawing is fetched with the page
  // (see vite.config.ts), so waiting for it here costs nothing and avoids a placeholder.
  const slug = projectSlugFromRoute(routePathFromLocalized(window.location.pathname));
  if (slug) await module.loadHeroScene(slug).catch(() => undefined);
  return { default: module.ProjectCaseStudy };
});
const ProjectsPage = lazy(async () => {
  const module = await import("./sections/Projects/ProjectsPage");
  await module.loadFirstScene().catch(() => undefined);
  return { default: module.ProjectsPage };
});
const NotFound = lazy(() =>
  import("./sections/NotFound/NotFound").then((module) => ({
    default: module.NotFound,
  })),
);

const loadingLabels: Record<Locale, string> = {
  en: "Loading page",
  de: "Seite wird geladen",
  it: "Caricamento della pagina",
};

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => localeFromPath(window.location.pathname));
  /** Where the page goes once a change of language is laid out: to an offset, or to a section wherever it is then. */
  const preservedScrollRef = useRef<number | HTMLElement | null>(null);
  const placeRef = useRef<SavedPlace | null>(null);
  const homeRef = useRef<HTMLElement>(null);
  const routePath = routePathFromLocalized(window.location.pathname);
  const projectSlug = projectSlugFromRoute(routePath);
  const isQuickCv = /^\/cv\/?$/.test(routePath);
  const isProjectIndex = /^\/projects\/?$/.test(routePath);

  const changeLocale = useCallback((nextLocale: Locale) => {
    if (nextLocale === locale) return;

    preservedScrollRef.current = window.scrollY;
    const currentRoute = routePathFromLocalized(window.location.pathname);
    // The first screen keeps its offset: a reader there expects the top to stay put.
    // Further down, each translation reflows the text above. The page then goes back to
    // the reader's place: the example they were at, or the text they were reading.
    const main = document.querySelector("main");
    placeRef.current = main && (window.scrollY >= window.innerHeight || playingScene()) ? notePlace(main) : null;
    const nextPath = localizedPath(currentRoute, nextLocale);
    window.history.replaceState(
      window.history.state,
      "",
      `${nextPath}${window.location.search}${window.location.hash}`,
    );
    setLocale(nextLocale);
  }, [locale]);

  // Back and Forward can lead to an entry in another language. Its scroll position was measured in that
  // language, so it is kept as a number and set again once that text is laid out.
  useEffect(() => followEntryLanguage({
    source: window,
    locale,
    path: () => window.location.pathname,
    onLeave: () => {
      preservedScrollRef.current = null;
      placeRef.current = null;
    },
    onArrive: (entryLocale) => {
      // While the page is still loading the browser goes on putting the position back by itself.
      if (document.readyState === "complete") {
        // For an entry that was opened at a section the browser can go to the section itself, in the language
        // that is still on the page. In its own language the section begins at another offset.
        const section = document.getElementById(hashTargetId(window.location.hash));
        preservedScrollRef.current = section && Math.abs(section.getBoundingClientRect().top) <= 1
          ? section
          : entryScroll(window.scrollY, document.documentElement.scrollHeight, window.innerHeight);
      }
      setLocale(entryLocale);
    },
  }), [locale]);

  // The new text is laid out: the page goes to the reader's place before it is painted. The fonts and
  // the scroll-driven parts may still move it a little, so this is done again once they have settled.
  useLayoutEffect(() => {
    const main = document.querySelector("main");
    if (placeRef.current && main) goToPlace(main, placeRef.current, LAYOUT_SWITCH_ROUTES);
  }, [locale]);

  useEffect(() => {
    applySeo(locale, routePath);

    const preservedScroll = preservedScrollRef.current;
    if (preservedScroll === null) return;

    let active = true;
    const restoreAfterLayout = async () => {
      await document.fonts.ready;
      if (!active) return;

      // The translation has another length, on the home page and in a case study alike.
      const { ScrollTrigger } = await loadGsap();
      if (!active) return;
      ScrollTrigger.refresh();

      window.requestAnimationFrame(() => {
        if (!active || preservedScrollRef.current === null) return;
        const maximumScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const top = typeof preservedScroll === "number" ? preservedScroll : preservedScroll.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: Math.min(top, maximumScroll), behavior: "auto" });
        preservedScrollRef.current = null;

        const place = placeRef.current;
        placeRef.current = null;
        const main = document.querySelector("main");
        if (place && main) returnToPlace(main, place);
      });
    };

    void restoreAfterLayout();
    return () => {
      active = false;
    };
  }, [locale, routePath]);

  // On the homepage a reader stays where they are when the window crosses a breakpoint, a tablet
  // is turned or the motion preference changes. The pages about the projects keep their own place (usePagePlace).
  useEffect(() => {
    const home = homeRef.current;
    if (!home) return;
    const keeper = keepReadingPlace(home);
    return () => keeper.stop();
  }, []);

  const fallback = <div className="route-loading" role="status" aria-label={loadingLabels[locale]} />;

  if (isQuickCv) {
    return (
      <PageBoundary locale={locale} part="page">
        <Suspense fallback={fallback}>
          <QuickCV locale={locale} onLocaleChange={changeLocale} />
        </Suspense>
      </PageBoundary>
    );
  }

  if (isProjectIndex) {
    return (
      <PageBoundary locale={locale} part="page">
        <Suspense fallback={fallback}>
          <ProjectsPage locale={locale} onLocaleChange={changeLocale} />
        </Suspense>
      </PageBoundary>
    );
  }

  if (projectSlug) {
    return (
      <PageBoundary locale={locale} part="page">
        <Suspense fallback={fallback}>
          <ProjectCaseStudy locale={locale} onLocaleChange={changeLocale} slug={projectSlug} />
        </Suspense>
      </PageBoundary>
    );
  }

  if (routePath !== "/") {
    return (
      <PageBoundary locale={locale} part="page">
        <Suspense fallback={fallback}>
          <NotFound locale={locale} onLocaleChange={changeLocale} />
        </Suspense>
      </PageBoundary>
    );
  }

  return (
    <HeroStory locale={locale} onLocaleChange={changeLocale} mainRef={homeRef}>
      <PageBoundary locale={locale} part="sections">
        <Suspense fallback={fallback}>
          <HomePage locale={locale} />
        </Suspense>
      </PageBoundary>
    </HeroStory>
  );
}
