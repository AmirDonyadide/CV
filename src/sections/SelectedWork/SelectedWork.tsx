import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { newTabLabels } from "../../components/a11y/a11y.copy";
import { Icon } from "../../components/icons/Icon";
import { furtherProjectNames, projectIds } from "../../data/projects";
import { localizedHref } from "../../i18n/routing";
import { createFollower, type Follower } from "../../motion/follower";
import { REDUCED_MOTION_QUERY, WIDE_LAYOUT_QUERY, selectedWorkLayout } from "../../motion/layoutMode";
import { watchHeldFocus } from "../../motion/revealHeldFocus";
import { useHeldBlocks } from "../../motion/useHeldBlocks";
import { useMediaQuery } from "../../motion/useMediaQuery";
import { useScrollRefreshOnResize } from "../../motion/useScrollRefreshOnResize";
import { sceneControllerFor } from "../../scenes/sceneControllers";
import { ScenePreview, preloadScene } from "../../scenes/SceneRenderer";
import { SceneScrollTrack } from "../../scenes/SceneScrollTrack";
import { SceneStartContext } from "../../scenes/sceneStart";
import { homePreviews, sceneSizes, type SceneId } from "../../scenes/scenes.registry";
import type { Locale } from "../Hero/hero.types";
import { selectedWorkCopy } from "./selectedWork.copy";
import { useSelectedWorkTimeline } from "./useSelectedWorkTimeline";
import styles from "./SelectedWork.module.css";

interface SelectedWorkProps {
  locale: Locale;
}

/** Pixels a held story keeps clear at the top of the window, for the site header when it shows. */
const STORY_CLEARANCE = 88;

/** A preview's height over its width, for the stylesheet: the stage keeps the drawing within a low window. */
const previewRatio = (id: SceneId) => Math.round((sceneSizes[id][1] / sceneSizes[id][0]) * 10000) / 10000;

export function SelectedWork({ locale }: SelectedWorkProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const indexRef = useRef<HTMLOListElement>(null);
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

  // On the stage, scroll drives the active project's illustration: it plays from the moment the stage
  // shows it until that project's text is let go, and the same value draws the line in the index.
  const drive = useRef<{ index: number; values: number[]; follower: Follower | null }>({ index: 0, values: [], follower: null });
  const paintProgress = useCallback((value: number) => {
    const section = sectionRef.current;
    const state = drive.current;
    state.values[state.index] = value;
    if (!section) return;
    const slot = section.querySelectorAll("[data-project-scene]")[state.index];
    sceneControllerFor(slot?.querySelector("figure[data-scene-id]") ?? null)?.setProgress(value);
    // Set on the index, which draws the line: set on the section, all of it would be restyled on every frame.
    indexRef.current?.style.setProperty("--story-progress", String(Math.round(value * 1000) / 1000));
  }, []);
  const followStory = useCallback((active: number, progress: number) => {
    const state = drive.current;
    if (state.follower && active === state.index) {
      state.follower.to(progress);
      return;
    }
    // The first report, or another project: its illustration starts where its own story is, not where the last one ended.
    state.follower ??= createFollower(paintProgress);
    state.index = active;
    state.follower.jump(progress);
  }, [paintProgress]);
  useEffect(() => () => drive.current.follower?.kill(), []);
  // An illustration that is put on the stage starts at the progress of its project's story.
  const stagedStart = useCallback((id: SceneId) => {
    const index = selectedWorkCopy.en.projects.findIndex((project) => homePreviews[project.slug] === id);
    return drive.current.values[index] ?? 0;
  }, []);

  // A story is held by its heading and summary where the whole text is taller than the window.
  useHeldBlocks(sectionRef, "[data-story-body]", { enabled: layout === "stage", least: STORY_CLEARANCE, essential: "[data-story-essential]", key: locale });
  useSelectedWorkTimeline({ sectionRef, layout, reducedMotion, onStageChange: showOnStage, onStoryProgress: followStory });
  useScrollRefreshOnResize(sectionRef);

  // A story held by its top keeps its links below the window for as long as it is held. A link that
  // takes the focus there is brought into view: the page moves on to where the story is let go.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || layout !== "stage") return;
    return watchHeldFocus(section);
  }, [layout]);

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
          // The stage exists in this layout only: its index cannot mark a reader's place (see placeKeeper).
          <div className={styles.visualColumn} role="group" aria-label={copy.illustrationsLabel} data-layout-only>
            <div className={styles.stickyStage}>
              <ol ref={indexRef} className={styles.projectIndex} aria-label={copy.heading}>
                {copy.projects.map((project) => (
                  <li key={project.slug} data-project-index data-lit>
                    <strong>{project.shortTitle}</strong>
                  </li>
                ))}
              </ol>

              <div className={styles.visualStack}>
                <SceneStartContext value={stagedStart}>
                  {copy.projects.map((project, index) => (
                    <div
                      key={project.slug}
                      className={styles.visualScene}
                      style={{ "--scene-ratio": previewRatio(homePreviews[project.slug]) } as CSSProperties}
                      data-project-scene={project.slug}
                    >
                      {index === staged.active || index === staged.leaving
                        ? <ScenePreview id={homePreviews[project.slug]} locale={locale} heading="p" />
                        : null}
                    </div>
                  ))}
                </SceneStartContext>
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
              data-lit
              aria-labelledby={`${project.slug}-title`}
            >
              {layout === "stacked" ? (
                <div className={styles.mobileVisual} data-project-mobile-visual>
                  {/* No stage here: the illustration plays while it crosses the window. */}
                  <SceneScrollTrack scenes={[homePreviews[project.slug]]} kind="pass">
                    <ScenePreview id={homePreviews[project.slug]} locale={locale} heading="p" />
                  </SceneScrollTrack>
                </div>
              ) : null}

              <div className={styles.storyBody} data-story-body>
                <div className={styles.storyHeading}>
                  <p>{project.shortTitle}</p>
                  <h3 id={`${project.slug}-title`}>{project.title}</h3>
                  <span className={styles.projectContext}>{project.context}</span>
                </div>

                <p className={styles.summary} data-story-essential>{project.summary}</p>
                <p className={styles.finding}>{project.finding}</p>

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
                </dl>

                <div className={styles.evidenceLinks}>
                  {/* The three stories carry the same link texts: the project's name tells them apart in a list of links. */}
                  <a className={styles.primaryLink} href={localizedHref(`/projects/${project.slug}`, locale)} aria-label={`${copy.caseStudyCta}: ${project.shortTitle}`}>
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
                      aria-label={`${link.label}: ${project.shortTitle} (${newTabLabels[locale]})`}
                    >
                      <span>{link.label}</span>
                      <Icon name="arrow-up-right" />
                    </a>
                  ))}
                </div>
              </div>
              <div className={styles.storyTravel} data-story-travel aria-hidden="true" />
            </article>
          ))}
        </div>
      </div>

      {/* The other projects used to follow here. Links to their section still lead to this place, and it leads on to them. */}
      <div id="additional-work" className={styles.allProjects}>
        <a href={localizedHref("/projects", locale)}>
          <span>{copy.allProjects.replace("{count}", String(projectIds.length))}</span>
          <Icon name="arrow-right" />
        </a>
        <p>{copy.furtherProjects.replace("{names}", Object.values(furtherProjectNames).join(", "))}</p>
      </div>
    </section>
  );
}
