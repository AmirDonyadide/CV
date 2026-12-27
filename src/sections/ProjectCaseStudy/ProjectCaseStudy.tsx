import { Suspense, lazy, useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Icon } from "../../components/icons/Icon";
import { localizedHref } from "../../i18n/routing";
import { hashTargetId } from "../../motion/hashTarget";
import { REDUCED_MOTION_QUERY, WIDE_LAYOUT_QUERY } from "../../motion/layoutMode";
import { watchHeldFocus } from "../../motion/revealHeldFocus";
import { useMediaQuery } from "../../motion/useMediaQuery";
import { sceneScrollDriverFor } from "../../scenes/sceneControllers";
import { SceneExample, loadScene } from "../../scenes/SceneRenderer";
import { SceneScrollTrack, type TrackMode } from "../../scenes/SceneScrollTrack";
import { caseStudyChapters, sceneAnchor, sceneCodes, type SceneId } from "../../scenes/scenes.registry";
import { sceneTitles, sceneUiCopy } from "../../scenes/scenes.titles";
import type { Locale } from "../Hero/hero.types";
import type { ProjectSlug } from "../SelectedWork/selectedWork.types";
import { CaseStudyNavigation } from "./CaseStudyNavigation";
import { caseStudyUiCopy, projectCaseStudies } from "./projectCaseStudy.copy";
import { useCaseStudyMotion } from "./useCaseStudyMotion";
import styles from "./ProjectCaseStudy.module.css";

interface ProjectCaseStudyProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  slug: ProjectSlug;
}

/** Examples whose divider the visitor moves by hand. Scroll leaves them alone. */
const handDriven: ReadonlySet<SceneId> = new Set<SceneId>(["se4g-compare"]);

// The thesis page compares one drawing before and after generalization. Only that page loads it.
const SplitMapFigure = lazy(() => import("../../scenes/nl2map/SplitMapFigure"));

// One unbroken word this long cannot share the next-project link's display size
// on a narrow screen; the stylesheet sizes those titles from the link instead.
const hasLongWord = (text: string) => text.split(/[\s-]+/).some((word) => word.length > 20);

function TextSection({
  id,
  number,
  title,
  paragraphs,
}: {
  id: string;
  number: string;
  title: string;
  paragraphs: string[];
}) {
  return (
    <section id={id} className={styles.textSection} data-case-reveal aria-labelledby={`${id}-title`}>
      <div className={styles.sectionHeading}>
        <span>{number}</span>
        <h2 id={`${id}-title`}>{title}</h2>
      </div>
      <div className={styles.prose}>
        {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
    </section>
  );
}

/** Loads the drawing a case study opens on, so the page can paint its hero complete the first time. */
export const loadHeroScene = (slug: ProjectSlug) => loadScene(caseStudyChapters[slug][0]);

/**
 * Takes the page to a section or an example. An example that scroll drives is
 * reached at the start of its own stretch of scroll, where it shows its first
 * step; everything else is scrolled into view.
 */
function goToTarget(target: HTMLElement, behavior: ScrollBehavior) {
  const driver = sceneScrollDriverFor(target);
  if (driver) driver.scrollToProgress(0, behavior);
  else target.scrollIntoView({ behavior });
}

export function ProjectCaseStudy({ locale, onLocaleChange, slug }: ProjectCaseStudyProps) {
  const articleRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const project = projectCaseStudies[locale][slug];
  const ui = caseStudyUiCopy[locale];
  const sceneUi = sceneUiCopy[locale];
  // The first chapter is the page's hero; the other two follow in "How it works".
  const [heroScene, ...laterScenes] = caseStudyChapters[slug];
  const scrollDriven = laterScenes.filter((id) => !handDriven.has(id));
  const wide = useMediaQuery(WIDE_LAYOUT_QUERY);
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  // The first example is held in view while it plays, and the title column is held beside it for as long.
  const [heroHold, setHeroHold] = useState<{ mode: TrackMode; height: number; limit: number }>({ mode: "static", height: 0, limit: 0 });
  const measureHero = useCallback((mode: TrackMode, height: number, limit: number) => {
    setHeroHold((current) => (current.mode === mode && current.height === height && current.limit === limit ? current : { mode, height, limit }));
  }, []);

  useCaseStudyMotion({ articleRef });

  const followChapterLink = (event: MouseEvent<HTMLAnchorElement>, id: SceneId) => {
    // A modified click opens the link elsewhere and is left to the browser.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const figure = document.getElementById(sceneAnchor(id));
    if (!figure) return;
    event.preventDefault();
    window.history.pushState(window.history.state, "", `#${sceneAnchor(id)}`);
    goToTarget(figure, reducedMotion ? "auto" : "smooth");
    // As with a link the browser follows itself, the keyboard goes on from the example.
    figure.focus({ preventScroll: true });
  };

  // The title column is held beside the first example. In a low window its links hang below the
  // window for as long: a link that takes the focus there is brought into view.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    return watchHeldFocus(hero);
  }, []);

  // The page is rendered after the document has loaded, so the browser cannot
  // follow a link to one of its sections or examples by itself.
  useEffect(() => {
    const target = document.getElementById(hashTargetId(window.location.hash));
    const article = articleRef.current;
    if (!target || !article) return;
    goToTarget(target, "auto");
    if (!("ResizeObserver" in window)) return;

    // The examples above the target are still loading and will take their full height.
    // The target is kept in place until the visitor takes over or the page has settled.
    const observer = new ResizeObserver(() => goToTarget(target, "auto"));
    const inputs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    const release = () => {
      observer.disconnect();
      window.clearTimeout(settled);
      inputs.forEach((input) => window.removeEventListener(input, release));
    };
    const settled = window.setTimeout(release, 4000);
    inputs.forEach((input) => window.addEventListener(input, release, { passive: true }));
    observer.observe(article);
    return release;
  }, []);

  return (
    <div className={styles.pageShell}>
      <CaseStudyNavigation copy={ui} locale={locale} onLocaleChange={onLocaleChange} />

      <main ref={articleRef} className={styles.article} itemScope itemType="https://schema.org/CreativeWork">
        <div className={styles.progress} aria-hidden="true"><i /></div>

        <header
          ref={heroRef}
          className={styles.caseHero}
          data-hero-mode={heroHold.mode}
          style={{ "--hero-held-height": heroHold.height > 0 ? `${heroHold.height}px` : "100svh", "--hero-hold-limit": `${heroHold.limit}px` } as CSSProperties}
        >
          <div className={styles.heroCopy} data-case-reveal>
            <p className={styles.caseMeta}>
              <span>{project.number}</span>
              <span>{project.shortTitle}</span>
            </p>
            <h1 itemProp="name">{project.title}</h1>
            <p className={styles.context}>{project.context}</p>
            <p className={styles.summary} itemProp="abstract">{project.summary}</p>
            <div className={styles.heroLinks}>
              {project.links.map((link, index) => (
                <a
                  key={link.href}
                  className={index === 0 ? styles.primaryAction : styles.textAction}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>{link.label}</span>
                  <Icon name="arrow-up-right" />
                </a>
              ))}
            </div>
          </div>

          <div className={styles.heroMediaWrap} data-case-reveal>
            <SceneScrollTrack scenes={[heroScene]} onMeasure={measureHero}>
              <SceneExample id={heroScene} locale={locale} heading="h2" />
            </SceneScrollTrack>
          </div>

          {/* After the first example, so the drawing is the first thing under the title on a phone. */}
          <nav className={styles.chapterLinks} data-case-reveal aria-label={sceneUi.chaptersLabel}>
            <ol>
              {caseStudyChapters[slug].map((id) => (
                <li key={id}>
                  <a href={`#${sceneAnchor(id)}`} onClick={(event) => followChapterLink(event, id)}>
                    <span aria-hidden="true">{sceneCodes[id]}</span>
                    {sceneTitles[locale][id].title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </header>

        <div className={styles.caseBody}>
          <div className={styles.overviewGrid}>
            <TextSection id="problem" number="01" title={ui.problem} paragraphs={project.problem} />
            <TextSection id="contribution" number="02" title={ui.contribution} paragraphs={project.contribution} />
          </div>

          <section className={styles.dataMethodSection} data-case-reveal aria-labelledby="data-title">
            <div className={styles.dataColumn}>
              <div className={styles.sectionHeading}>
                <span>03</span>
                <h2 id="data-title">{ui.data}</h2>
              </div>
              <dl className={styles.dataList}>
                {project.data.map((item) => (
                  <div key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className={styles.methodColumn} aria-labelledby="method-title">
              <div className={styles.sectionHeading}>
                <span>04</span>
                <h2 id="method-title">{ui.method}</h2>
              </div>
              <ol className={styles.methodList}>
                {project.method.map((step, index) => (
                  <li key={step.title}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <div>
                      <h3>{step.title}</h3>
                      <p>{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className={styles.outputSection} data-case-reveal>
            <div className={styles.outputColumn} aria-labelledby="output-title">
              <div className={styles.sectionHeading}>
                <span>05</span>
                <h2 id="output-title">{ui.results}</h2>
              </div>
              <ul className={styles.outputList}>
                {project.outputs.map((output) => <li key={output}>{output}</li>)}
              </ul>
            </div>
            <div className={styles.techColumn} aria-labelledby="technology-title">
              <div className={styles.sectionHeading}>
                <span>06</span>
                <h2 id="technology-title">{ui.technology}</h2>
              </div>
              <ul className={styles.technologyList}>
                {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
              </ul>
            </div>
          </section>

          <section id="how-it-works" className={styles.examplesSection} data-case-reveal aria-labelledby="how-it-works-title">
            <div className={styles.examplesHeading}>
              <div className={styles.sectionHeading}>
                <span>07</span>
                <h2 id="how-it-works-title">{sceneUi.howItWorks}</h2>
              </div>
              <p>{project.examplesIntro}</p>
            </div>

            {slug === "nl2map" ? (
              <div className={styles.comparison}>
                {/* The figure's own box is kept while its drawing loads, so the examples below do not move. */}
                <Suspense fallback={<div className={styles.comparisonLoading} role="status" aria-label={sceneUi.loading} />}>
                  <SplitMapFigure locale={locale} heading="h3" />
                </Suspense>
              </div>
            ) : null}

            {wide ? (
              // Side by side, the two examples are held together. Those that scroll drives play one
              // after the other; one that is moved by hand can be moved for as long as they are held.
              <SceneScrollTrack scenes={scrollDriven} className={styles.examplesGrid}>
                {laterScenes.map((id) => <SceneExample key={id} id={id} locale={locale} heading="h3" />)}
              </SceneScrollTrack>
            ) : (
              <div className={styles.examplesGrid}>
                {laterScenes.map((id) => (handDriven.has(id) ? (
                  <SceneExample key={id} id={id} locale={locale} heading="h3" />
                ) : (
                  <SceneScrollTrack key={id} scenes={[id]}>
                    <SceneExample id={id} locale={locale} heading="h3" />
                  </SceneScrollTrack>
                )))}
              </div>
            )}
          </section>

          <section className={styles.linksSection} data-case-reveal aria-labelledby="project-links-title">
            <div>
              <h2 id="project-links-title">{ui.projectLinks}</h2>
              {project.links.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                  <span>{link.label}</span>
                  <Icon name="arrow-up-right" />
                </a>
              ))}
            </div>
            <a className={styles.nextProject} href={localizedHref(`/projects/${project.nextSlug}`, locale)}>
              <span>{ui.nextProject}</span>
              <strong data-long-word={hasLongWord(project.nextTitle) || undefined}>{project.nextTitle}</strong>
              <Icon name="arrow-right" />
            </a>
          </section>
        </div>

        <footer className={styles.caseFooter}>
          <div className={styles.footerLinks}>
            <a href={localizedHref("/#projects", locale)}>{ui.backToWork}</a>
            <a href={localizedHref("/#contact", locale)}>{ui.contact}</a>
          </div>
          <span>Amirhossein Donyadidegan</span>
        </footer>
      </main>
    </div>
  );
}
