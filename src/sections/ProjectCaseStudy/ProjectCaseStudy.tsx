import { Suspense, lazy, useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { NewTabNote } from "../../components/a11y/NewTabNote";
import { SkipLink } from "../../components/a11y/SkipLink";
import { Icon } from "../../components/icons/Icon";
import { localizedHref } from "../../i18n/routing";
import { REDUCED_MOTION_QUERY, WIDE_LAYOUT_QUERY } from "../../motion/layoutMode";
import { stateWithoutPlace } from "../../motion/readingPlace";
import { watchHeldFocus } from "../../motion/revealHeldFocus";
import { useMediaQuery } from "../../motion/useMediaQuery";
import { SceneBoundary, SceneExample, loadScene } from "../../scenes/SceneRenderer";
import { SceneScrollTrack, type TrackMode } from "../../scenes/SceneScrollTrack";
import { caseStudyChapters, sceneAnchor, type SceneId } from "../../scenes/scenes.registry";
import { sceneTitles, sceneUiCopy } from "../../scenes/scenes.titles";
import type { Locale } from "../Hero/hero.types";
import type { ProjectSlug } from "../SelectedWork/selectedWork.types";
import type { CaseStudyFinding } from "./projectCaseStudy.types";
import { CaseStudyNavigation } from "./CaseStudyNavigation";
import { caseStudyUiCopy, projectCaseStudies } from "./projectCaseStudy.copy";
import { useCaseStudyMotion } from "./useCaseStudyMotion";
import { goToTarget, useCaseStudyPlace } from "./useCaseStudyPlace";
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

function TextSection({ id, title, paragraphs }: { id: string; title: string; paragraphs: string[] }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={styles.sectionTitle}>{title}</h2>
      <div className={styles.prose}>
        {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
    </section>
  );
}

const share = (value: number, whole: number) => ({ "--share": value / whole }) as CSSProperties;

/** The fact a case study's results open with. Its counts are drawn to scale, and every count is also written out. */
function Finding({ finding: { statement, question, counts, split, note } }: { finding: CaseStudyFinding }) {
  const highest = Math.max(...(counts ?? []).map(({ value }) => value));
  return (
    <div className={styles.finding}>
      <p className={styles.findingStatement}>{statement}</p>
      {question ? <blockquote className={styles.findingQuestion} lang="en"><p>{question}</p></blockquote> : null}
      {counts ? (
        <dl className={styles.findingCounts}>
          {counts.map(({ label, value }) => (
            <div key={label} style={share(value, highest)}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {split ? (
        <dl className={styles.findingSplit}>
          {split.map(({ label, value }) => (
            <div key={label} style={share(value, split[0].value + split[1].value)}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <p className={styles.findingNote}>{note}</p>
    </div>
  );
}

/** Loads the drawing a case study opens on, so the page can paint its hero complete the first time. */
export const loadHeroScene = (slug: ProjectSlug) => loadScene(caseStudyChapters[slug][0]);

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
  // Opens the page at the part its address names, or where a returning reader was.
  useCaseStudyPlace(articleRef);

  const followChapterLink = (event: MouseEvent<HTMLAnchorElement>, id: SceneId) => {
    // A modified click opens the link elsewhere and is left to the browser.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const figure = document.getElementById(sceneAnchor(id));
    if (!figure) return;
    event.preventDefault();
    // A new history entry: the place noted in this one stays with this one.
    window.history.pushState(stateWithoutPlace(window.history.state), "", `#${sceneAnchor(id)}`);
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

  return (
    <div className={styles.pageShell}>
      <SkipLink locale={locale} targetId="project-title" />
      <CaseStudyNavigation copy={ui} locale={locale} onLocaleChange={onLocaleChange} />

      <main ref={articleRef} className={styles.article} itemScope itemType="https://schema.org/CreativeWork">
        <div className={styles.progress} aria-hidden="true"><i /></div>

        <header
          ref={heroRef}
          className={styles.caseHero}
          data-hero-mode={heroHold.mode}
          style={{ "--hero-held-height": heroHold.height > 0 ? `${heroHold.height}px` : "100svh", "--hero-hold-limit": `${heroHold.limit}px` } as CSSProperties}
        >
          {/* A held block may be held as far as the box around it. The column gives it the row it shares with the
              example, so the title is let go with the example and does not run over the links below. */}
          <div className={styles.heroColumn}>
            <div className={styles.heroCopy}>
              <p className={styles.caseMeta}>{project.shortTitle}</p>
              <h1 id="project-title" tabIndex={-1} itemProp="name">{project.title}</h1>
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
                    <span>{link.label}<NewTabNote locale={locale} /></span>
                    <Icon name="arrow-up-right" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.heroMediaWrap}>
            <SceneScrollTrack scenes={[heroScene]} onMeasure={measureHero}>
              <SceneExample id={heroScene} locale={locale} heading="h2" />
            </SceneScrollTrack>
          </div>

          {/* After the first example, so the drawing is the first thing under the title on a phone. */}
          <nav className={styles.chapterLinks} aria-labelledby="chapter-links-title">
            <p id="chapter-links-title">{sceneUi.chaptersLabel}</p>
            <ol>
              {laterScenes.map((id) => (
                <li key={id}>
                  <a href={`#${sceneAnchor(id)}`} onClick={(event) => followChapterLink(event, id)}>
                    {sceneTitles[locale][id].title}
                    <Icon name="arrow-down" />
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </header>

        <div className={styles.caseBody}>
          {/* What came out stands first, with its limits beside it: the rest of the page says how it came about. */}
          <section className={styles.results} aria-labelledby="output-title">
            <h2 id="output-title" className={styles.sectionTitle}>{ui.results}</h2>
            <Finding finding={project.finding} />
            <ul className={styles.outputList}>
              {project.outputs.map((output) => <li key={output}>{output}</li>)}
            </ul>
          </section>

          <div className={styles.overview}>
            <TextSection id="problem" title={ui.problem} paragraphs={project.problem} />
            <div>
              <TextSection id="contribution" title={ui.contribution} paragraphs={project.contribution} />
              <section className={styles.stack} aria-labelledby="technology-title">
                <h2 id="technology-title" className={styles.sectionTitle}>{ui.technology}</h2>
                <p>{project.technologies.join(", ")}</p>
              </section>
            </div>
          </div>

          <div className={styles.dataMethod}>
            <section aria-labelledby="data-title">
              <h2 id="data-title" className={styles.sectionTitle}>{ui.data}</h2>
              <dl className={styles.dataList}>
                {project.data.map((item) => (
                  <div key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.detail}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section aria-labelledby="method-title">
              <h2 id="method-title" className={styles.sectionTitle}>{ui.method}</h2>
              <ol className={styles.methodList}>
                {project.method.map((step, index) => (
                  <li key={step.title}>
                    <span>{index + 1}</span>
                    <h3>{step.title}</h3>
                    <p>{step.detail}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <section id="how-it-works" className={styles.examplesSection} aria-labelledby="how-it-works-title">
            <div className={styles.examplesHeading}>
              <h2 id="how-it-works-title" className={styles.sectionTitle}>{sceneUi.howItWorks}</h2>
              <p>{project.examplesIntro}</p>
            </div>

            {slug === "nl2map" ? (
              <div className={styles.comparison}>
                {/* The figure's own box is kept while its drawing loads, so the examples below do not move. */}
                <SceneBoundary fallback={<div className={styles.comparisonLoading}><p>{sceneUi.drawingMissing}</p></div>}>
                  <Suspense fallback={<div className={styles.comparisonLoading} role="status" aria-label={sceneUi.loading} />}>
                    <SplitMapFigure locale={locale} heading="h3" />
                  </Suspense>
                </SceneBoundary>
              </div>
            ) : null}

            {/* Side by side the two examples are held together and play one after the other; below each
                other each is held by itself. The markup is the same in both, so crossing from one to the
                other keeps the figures, their steps and the focus. One that is moved by hand belongs to no
                track of its own: it can be moved for as long as it is in view. */}
            <SceneScrollTrack scenes={scrollDriven} enabled={wide} className={styles.examplesGrid}>
              {laterScenes.map((id) => (handDriven.has(id) ? (
                <SceneExample key={id} id={id} locale={locale} heading="h3" />
              ) : (
                <SceneScrollTrack key={id} scenes={[id]} enabled={!wide}>
                  <SceneExample id={id} locale={locale} heading="h3" />
                </SceneScrollTrack>
              )))}
            </SceneScrollTrack>
          </section>

          <section className={styles.linksSection} aria-labelledby="project-links-title">
            <div>
              <h2 id="project-links-title">{ui.projectLinks}</h2>
              {project.links.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                  <span>{link.label}<NewTabNote locale={locale} /></span>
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
