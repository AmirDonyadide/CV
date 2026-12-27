import { useEffect, useRef } from "react";
import { Icon } from "../../components/icons/Icon";
import { localizedHref } from "../../i18n/routing";
import { hashTargetId } from "../../motion/hashTarget";
import { SceneExample, loadScene } from "../../scenes/SceneRenderer";
import { caseStudyChapters, sceneAnchor, sceneCodes } from "../../scenes/scenes.registry";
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

export function ProjectCaseStudy({ locale, onLocaleChange, slug }: ProjectCaseStudyProps) {
  const articleRef = useRef<HTMLElement>(null);
  const project = projectCaseStudies[locale][slug];
  const ui = caseStudyUiCopy[locale];
  const sceneUi = sceneUiCopy[locale];
  // The first chapter is the page's hero; the other two follow in "How it works".
  const [heroScene, ...laterScenes] = caseStudyChapters[slug];

  useCaseStudyMotion({ articleRef });

  // The page is rendered after the document has loaded, so the browser cannot
  // follow a link to one of its sections or examples by itself.
  useEffect(() => {
    const target = document.getElementById(hashTargetId(window.location.hash));
    const article = articleRef.current;
    if (!target || !article) return;
    target.scrollIntoView();
    if (!("ResizeObserver" in window)) return;

    // The examples above the target are still loading and will take their full height.
    // The target is kept in place until the visitor takes over or the page has settled.
    const observer = new ResizeObserver(() => target.scrollIntoView());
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

        <header className={styles.caseHero}>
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
            <SceneExample id={heroScene} locale={locale} heading="h2" />
          </div>

          {/* After the first example, so the drawing is the first thing under the title on a phone. */}
          <nav className={styles.chapterLinks} data-case-reveal aria-label={sceneUi.chaptersLabel}>
            <ol>
              {caseStudyChapters[slug].map((id) => (
                <li key={id}>
                  <a href={`#${sceneAnchor(id)}`}>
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

            <div className={styles.examplesGrid}>
              {laterScenes.map((id) => <SceneExample key={id} id={id} locale={locale} heading="h3" />)}
            </div>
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
