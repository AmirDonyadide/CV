import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { localeFromPath, localizedPath, routePathFromLocalized } from "./i18n/routing";
import { loadGsap } from "./motion/loadGsap";
import { movedReadingAnchor, pickReadingAnchor, readingAnchorOffset, type BlockEdges, type ReadingAnchor } from "./motion/readingAnchor";
import { playingScene, resumePlayingScene, type PlayingScene } from "./scenes/sceneControllers";
import { applySeo } from "./seo/applySeo";
import { projectSlugFromRoute } from "./seo/seo.data";
import { HeroStory } from "./sections/Hero/HeroStory";
import type { Locale } from "./sections/Hero/hero.types";

const HomePage = lazy(() => import("./HomePage"));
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

const readingBlocks = "main :is(h1, h2, h3, p, li, dt, dd, figure)";
const unrendered: BlockEdges = { top: 0, bottom: 0 };

/**
 * Content that is held in place does not move with the page, so it cannot mark
 * the reader's place. A sticky block counts only while it is held: before it
 * reaches the place it stays at, and after it is let go, it scrolls like any other.
 */
function scrollsWithPage(element: Element): boolean {
  for (let node: Element | null = element; node && node.tagName !== "MAIN"; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (style.position === "fixed") return false;
    if (style.position === "sticky" && Math.abs(node.getBoundingClientRect().top - (Number.parseFloat(style.top) || 0)) < 1) return false;
  }
  return true;
}

/** Block edges in document order; `anchorCandidatesOnly` blanks every block that cannot be the anchor. */
function readingBlockEdges(anchorCandidatesOnly = false): BlockEdges[] {
  const nearby = window.innerHeight * 2;
  return Array.from(document.querySelectorAll(readingBlocks), (block) => {
    const { top, bottom } = block.getBoundingClientRect();
    if (anchorCandidatesOnly && (bottom <= 0 || top > nearby || !scrollsWithPage(block))) return unrendered;
    return { top, bottom };
  });
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => localeFromPath(window.location.pathname));
  const preservedScrollRef = useRef<number | null>(null);
  const readingAnchorRef = useRef<{ anchor: ReadingAnchor; block: Element | undefined } | null>(null);
  const playingSceneRef = useRef<PlayingScene | null>(null);
  const routePath = routePathFromLocalized(window.location.pathname);
  const projectSlug = projectSlugFromRoute(routePath);
  const isQuickCv = /^\/cv\/?$/.test(routePath);

  const changeLocale = useCallback((nextLocale: Locale) => {
    if (nextLocale === locale) return;

    preservedScrollRef.current = window.scrollY;
    // A scene that scroll is playing keeps its state through the change (see below).
    playingSceneRef.current = playingScene();
    const currentRoute = routePathFromLocalized(window.location.pathname);
    // The first screen keeps its offset: a reader there expects the top to stay put.
    // Further down, each translation reflows the text above, so the page keeps the
    // block the reader was on instead of a scroll offset that now points elsewhere.
    const anchor = window.scrollY >= window.innerHeight ? pickReadingAnchor(readingBlockEdges(true)) : null;
    readingAnchorRef.current = anchor && { anchor, block: document.querySelectorAll(readingBlocks)[anchor.index] };
    const nextPath = localizedPath(currentRoute, nextLocale);
    window.history.replaceState(
      window.history.state,
      "",
      `${nextPath}${window.location.search}${window.location.hash}`,
    );
    setLocale(nextLocale);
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

        const saved = readingAnchorRef.current;
        readingAnchorRef.current = null;
        // The translation is longer or shorter above the scene that was playing. The page goes to where
        // that scene shows the same progress; the text held beside it is then where it was as well.
        const playing = playingSceneRef.current;
        playingSceneRef.current = null;
        if (playing && resumePlayingScene(playing)) return;
        if (saved) {
          // The block keeps its node through a language change. Its place in the list is looked
          // up again, because an illustration may have loaded above it and added blocks of its own.
          const index = saved.block?.isConnected ? Array.from(document.querySelectorAll(readingBlocks)).indexOf(saved.block) : -1;
          window.scrollBy({ top: readingAnchorOffset(movedReadingAnchor(saved.anchor, index), readingBlockEdges()), behavior: "auto" });
        }
      });
    };

    void restoreAfterLayout();
    return () => {
      active = false;
    };
  }, [locale, routePath]);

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
    <main>
      <HeroStory locale={locale} onLocaleChange={changeLocale} />
      <Suspense fallback={fallback}>
        <HomePage locale={locale} />
      </Suspense>
    </main>
  );
}
