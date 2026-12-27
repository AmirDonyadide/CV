import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Icon } from "../../components/icons/Icon";
import { localizedHref } from "../../i18n/routing";
import { REDUCED_MOTION_QUERY, WIDE_LAYOUT_QUERY, selectedWorkLayout } from "../../motion/layoutMode";
import { useMediaQuery } from "../../motion/useMediaQuery";
import { useScrollRefreshOnResize } from "../../motion/useScrollRefreshOnResize";
import { ScenePreview, preloadScene } from "../../scenes/SceneRenderer";
import { homePreviews } from "../../scenes/scenes.registry";
import type { Locale } from "../Hero/hero.types";
import { selectedWorkCopy } from "./selectedWork.copy";
import { useSelectedWorkTimeline } from "./useSelectedWorkTimeline";
import styles from "./SelectedWork.module.css";

interface SelectedWorkProps {
  locale: Locale;
}

export function SelectedWork({ locale }: SelectedWorkProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const copy = selectedWorkCopy[locale];
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  // One layout is mounted at a time: the sticky stage, or a figure above each story.
  const layout = selectedWorkLayout(useMediaQuery(WIDE_LAYOUT_QUERY), reducedMotion);
  // The stage holds the active project's illustration, and the one it replaces while the two crossfade.
  const [staged, setStaged] = useState<{ active: number; leaving: number | null }>({ active: 0, leaving: null });

  const showOnStage = useCallback((active: number, leaving: number | null) => {
    // The timeline calls this from a scroll update. Rendering before the next
    // paint puts the incoming illustration in place as its fade begins.
    queueMicrotask(() => flushSync(() => {
      setStaged((current) => current.active === active && current.leaving === leaving ? current : { active, leaving });
    }));
  }, []);

  useSelectedWorkTimeline({ sectionRef, layout, reducedMotion, onStageChange: showOnStage });
  useScrollRefreshOnResize(sectionRef);

  // All three drawings are fetched once the section exists, so the stage never
  // fades in a placeholder when another project becomes the active one.
  useEffect(() => {
    Object.values(homePreviews).forEach(preloadScene);
  }, []);

  // A layout change can cut a crossfade short. The stage that is mounted next
  // starts with the active illustration alone.
  useEffect(() => {
    setStaged((current) => (current.leaving === null ? current : { active: current.active, leaving: null }));
  }, [layout]);

  return (
    <section id="projects" ref={sectionRef} className={styles.section} aria-labelledby="selected-work-title">
      <header className={styles.sectionHeader}>
        <h2 id="selected-work-title" tabIndex={-1}>{copy.heading}</h2>
      </header>

      <div className={styles.projectSequence} data-project-sequence>
        {layout === "stage" ? (
          <div className={styles.visualColumn} role="group" aria-label={copy.illustrationsLabel}>
            <div className={styles.stickyStage}>
              <ol className={styles.projectIndex} aria-label={copy.heading}>
                {copy.projects.map((project) => (
                  <li key={project.slug} data-project-index>
                    <span>{project.number}</span>
                    <strong>{project.shortTitle}</strong>
                  </li>
                ))}
              </ol>

              <div className={styles.visualStack}>
                {copy.projects.map((project, index) => (
                  <div key={project.slug} className={styles.visualScene} data-project-scene={project.slug}>
                    {index === staged.active || index === staged.leaving
                      ? <ScenePreview id={homePreviews[project.slug]} locale={locale} heading="p" />
                      : null}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        <div className={styles.stories}>
          {copy.projects.map((project) => (
            <article
              key={project.slug}
              className={styles.projectStory}
              data-project-story={project.slug}
              aria-labelledby={`${project.slug}-title`}
            >
              {layout === "stacked" ? (
                <div className={styles.mobileVisual} data-project-mobile-visual>
                  <ScenePreview id={homePreviews[project.slug]} locale={locale} heading="p" />
                </div>
              ) : null}

              <div className={styles.storyHeading}>
                <span className={styles.projectNumber}>{project.number}</span>
                <div>
                  <p>{project.shortTitle}</p>
                  <h3 id={`${project.slug}-title`}>{project.title}</h3>
                  <span className={styles.projectContext}>{project.context}</span>
                </div>
              </div>

              <p className={styles.summary}>{project.summary}</p>

              <dl className={styles.projectFacts}>
                <div>
                  <dt>{copy.fields.role}</dt>
                  <dd>{project.role}</dd>
                </div>
                <div>
                  <dt>{copy.fields.technologies}</dt>
                  <dd>
                    <ul className={styles.technologyList}>
                      {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
                    </ul>
                  </dd>
                </div>
                <div>
                  <dt>{copy.fields.output}</dt>
                  <dd>{project.output}</dd>
                </div>
              </dl>

              <div className={styles.evidenceLinks}>
                <a className={styles.primaryLink} href={localizedHref(`/projects/${project.slug}`, locale)}>
                  <span>{copy.caseStudyCta}</span>
                  <Icon name="arrow-right" />
                </a>
                {project.evidenceLinks.map((link) => (
                  <a
                    key={link.href}
                    className={styles.secondaryLink}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>{link.label}</span>
                    <Icon name="arrow-up-right" />
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>

    </section>
  );
}
