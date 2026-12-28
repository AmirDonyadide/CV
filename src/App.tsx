import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { localeFromPath, localizedPath, routePathFromLocalized } from "./i18n/routing";
import { loadGsap } from "./motion/loadGsap";
import { goToPlace, keepReadingPlace, notePlace, returnToPlace } from "./motion/placeKeeper";
import { LAYOUT_SWITCH_ROUTES, type SavedPlace } from "./motion/readingPlace";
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
  const preservedScrollRef = useRef<number | null>(null);
  const placeRef = useRef<SavedPlace | null>(null);
  const homeRef = useRef<HTMLElement>(null);
  const routePath = routePathFromLocalized(window.location.pathname);
  const projectSlug = projectSlugFromRoute(routePath);
  const isQuickCv = /^\/cv\/?$/.test(routePath);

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

  // The new text is laid out: the page goes to the reader's place before it is painted. The fonts and
  // the scroll-driven parts may still move it a little, so this is done again once they have settled.
  useLayoutEffect(() => {
    const main = document.querySelector("main");
    if (placeRef.current && main) goToPlace(main, placeRef.current, LAYOUT_SWITCH_ROUTES);
  }, [locale]);

  useEffect(() => {
    window.localStorage.setItem("portfolio-language", locale);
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
        if (!active) return;
        const maximumScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        window.scrollTo({ top: Math.min(preservedScroll, maximumScroll), behavior: "auto" });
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
  // is turned or the motion preference changes. A case study keeps its own place (useCaseStudyPlace).
  useEffect(() => {
    const home = homeRef.current;
    if (!home) return;
    const keeper = keepReadingPlace(home);
    return () => keeper.stop();
  }, []);

  const fallback = <div className="route-loading" role="status" aria-label={loadingLabels[locale]} />;

  if (isQuickCv) {
    return (
      <Suspense fallback={fallback}>
        <QuickCV locale={locale} onLocaleChange={changeLocale} />
      </Suspense>
    );
  }

  if (projectSlug) {
    return (
      <Suspense fallback={fallback}>
        <ProjectCaseStudy locale={locale} onLocaleChange={changeLocale} slug={projectSlug} />
      </Suspense>
    );
  }

  if (routePath !== "/") {
    return (
      <Suspense fallback={fallback}>
        <NotFound locale={locale} onLocaleChange={changeLocale} />
      </Suspense>
    );
  }

  return (
    <HeroStory locale={locale} onLocaleChange={changeLocale} mainRef={homeRef}>
      <Suspense fallback={fallback}>
        <HomePage locale={locale} />
      </Suspense>
    </HeroStory>
  );
}
