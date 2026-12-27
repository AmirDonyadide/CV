import { useRef, useState } from "react";
import { Icon } from "../../components/icons/Icon";
import { WIDE_LAYOUT_QUERY, additionalWorkPanel, nextOpenExample, shownExample } from "../../motion/layoutMode";
import { useMediaQuery } from "../../motion/useMediaQuery";
import { useScrollRefreshOnResize } from "../../motion/useScrollRefreshOnResize";
import { SceneExample, preloadScene } from "../../scenes/SceneRenderer";
import { additionalScenes } from "../../scenes/scenes.registry";
import type { Locale } from "../Hero/hero.types";
import { additionalWorkCopy } from "./additionalWork.copy";
import type { AdditionalProject, AdditionalProjectId } from "./additionalWork.types";
import styles from "./AdditionalWork.module.css";

interface AdditionalWorkProps {
  locale: Locale;
}

const RAIL_PANEL_ID = "additional-example";
const inlinePanelId = (id: AdditionalProjectId) => `additional-example-${id}`;

interface ProjectRowProps {
  exampleLabel: string;
  /** True while this project's example is the one shown. */
  expanded: boolean;
  /** Set when the example opens in place, under this row. */
  inline: boolean;
  locale: Locale;
  onToggle: () => void;
  openLabel: string;
  project: AdditionalProject;
  technologiesLabel: string;
}

function ProjectRow({ exampleLabel, expanded, inline, locale, onToggle, openLabel, project, technologiesLabel }: ProjectRowProps) {
  const scene = additionalScenes[project.id];
  const preload = () => preloadScene(scene);

  return (
    <li className={styles.projectItem} data-active={expanded ? "true" : undefined}>
      <article className={styles.projectRow}>
        <span className={styles.number}>{project.number}</span>
        <div className={styles.rowTitle}>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
        </div>
        <div className={styles.rowMeta}>
          <span>{project.type}</span>
          <ul aria-label={technologiesLabel}>
            {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
          </ul>
        </div>
        <div className={styles.rowActions}>
          <button
            className={styles.rowAction}
            type="button"
            onClick={(event) => {
              const button = event.currentTarget;
              onToggle();
              // Opening this example closes the one that was open. If that one stood above,
              // the page moves up by its height: keep the button that was used on screen.
              window.requestAnimationFrame(() => button.scrollIntoView({ block: "nearest" }));
            }}
            onPointerEnter={preload}
            onFocus={preload}
            aria-controls={inline ? inlinePanelId(project.id) : RAIL_PANEL_ID}
            // In place the button opens and closes its panel. Beside the list one example is
            // always shown, so the button is the pressed one of four and cannot be released.
            aria-expanded={inline ? expanded : undefined}
            aria-pressed={inline ? undefined : expanded}
            aria-label={`${exampleLabel}: ${project.title}`}
          >
            <span>{exampleLabel}</span>
            <Icon className={styles.workflowGlyph} name="data-pipeline" />
            <Icon className={styles.disclosureGlyph} name="chevron-down" />
          </button>
          {project.href ? (
            <a
              className={styles.rowAction}
              href={project.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`${openLabel}: ${project.title}`}
            >
              <span>{openLabel}</span>
              <Icon name="arrow-up-right" />
            </a>
          ) : (
            <span className={styles.rowNote}>{project.context}</span>
          )}
        </div>
      </article>

      {inline ? (
        <div id={inlinePanelId(project.id)} className={styles.inlineExample} hidden={!expanded}>
          {expanded ? <SceneExample id={scene} locale={locale} heading="h4" /> : null}
        </div>
      ) : null}
    </li>
  );
}

export function AdditionalWork({ locale }: AdditionalWorkProps) {
  const copy = additionalWorkCopy[locale];
  const sectionRef = useRef<HTMLElement>(null);
  const panel = additionalWorkPanel(useMediaQuery(WIDE_LAYOUT_QUERY));
  useScrollRefreshOnResize(sectionRef);
  // The project whose example the visitor chose. Beside the list one example is always shown; in place all start closed.
  const [openId, setOpenId] = useState<AdditionalProjectId | null>(null);
  const firstId = copy.projects[0].id;
  const shownId = shownExample(panel, openId, firstId);
  const shownProject = copy.projects.find((project) => project.id === shownId);

  return (
    <section id="additional-work" ref={sectionRef} className={styles.section} aria-labelledby="additional-work-title">
      <header className={styles.sectionHeader}>
        <h2 id="additional-work-title" tabIndex={-1}>{copy.heading}</h2>
      </header>

      <div className={styles.content}>
        <ol className={styles.projectList} aria-label={copy.projectIndexLabel}>
          {copy.projects.map((project) => (
            <ProjectRow
              key={project.id}
              project={project}
              locale={locale}
              inline={panel === "inline"}
              expanded={shownId === project.id}
              onToggle={() => setOpenId((open) => nextOpenExample(panel, shownExample(panel, open, firstId), project.id))}
              exampleLabel={copy.exampleLabel}
              openLabel={copy.openProject}
              technologiesLabel={copy.technologiesLabel}
            />
          ))}
        </ol>

        {panel === "rail" && shownProject ? (
          <div id={RAIL_PANEL_ID} className={styles.previewRail} role="region" aria-label={`${copy.exampleLabel}: ${shownProject.title}`}>
            <div className={styles.previewSticky}>
              <div className={styles.previewHeader}>
                <span>{shownProject.type}</span>
                <strong>{shownProject.title}</strong>
                <small>{shownProject.context}</small>
              </div>
              {/* The rail follows the last project in the document, so its title is not a heading under that project. */}
              <SceneExample key={shownProject.id} id={additionalScenes[shownProject.id]} locale={locale} heading="p" />
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
