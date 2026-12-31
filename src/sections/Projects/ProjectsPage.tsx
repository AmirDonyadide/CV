import { useRef } from "react";
import { newTabLabels } from "../../components/a11y/a11y.copy";
import { SkipLink } from "../../components/a11y/SkipLink";
import { Icon } from "../../components/icons/Icon";
import { PageFooter } from "../../components/page-frame/PageFooter";
import { PageNavigation } from "../../components/page-frame/PageNavigation";
import { localizedHref } from "../../i18n/routing";
import { followPageLink, usePagePlace } from "../../motion/usePagePlace";
import { SceneExample, ScenePreview, loadScene } from "../../scenes/SceneRenderer";
import { SceneScrollTrack } from "../../scenes/SceneScrollTrack";
import { SceneStartContext } from "../../scenes/sceneStart";
import { additionalScenes, homePreviews } from "../../scenes/scenes.registry";
import { additionalWorkCopy } from "../AdditionalWork/additionalWork.copy";
import type { AdditionalProject } from "../AdditionalWork/additionalWork.types";
import type { Locale } from "../Hero/hero.types";
import { selectedWorkCopy } from "../SelectedWork/selectedWork.copy";
import type { FlagshipProject } from "../SelectedWork/selectedWork.types";
import { projectsCopy } from "./projects.copy";
import styles from "./ProjectsPage.module.css";

interface ProjectsPageProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}

/** Tools named in the list at the top. All of them stand with the project itself. */
const TOOLS_IN_INDEX = 3;

/** The examples open on their result: seen in passing, it says the most. The steps lead back to the start. */
const atResult = () => 1;

/** Loads the drawing that the first window may already show, so it does not come in over a placeholder. */
export const loadFirstScene = () => loadScene(homePreviews.nl2map);

function Tools({ names, label }: { names: readonly string[]; label: string }) {
  return (
    <ul className={styles.tools} aria-label={label}>
      {names.map((name) => <li key={name}>{name}</li>)}
    </ul>
  );
}

function OutsideLink({ href, label, project, locale }: { href: string; label: string; project: string; locale: Locale }) {
  return (
    <a className={styles.outsideLink} href={href} target="_blank" rel="noreferrer" aria-label={`${label}: ${project} (${newTabLabels[locale]})`}>
      <span>{label}</span>
      <Icon name="arrow-up-right" />
    </a>
  );
}

/** A project with a case study. Its drawing plays while it crosses the window, as on the homepage. */
function Flagship({ project, locale }: { project: FlagshipProject; locale: Locale }) {
  const scene = homePreviews[project.slug];
  const { caseStudyCta } = selectedWorkCopy[locale];
  return (
    <article id={project.slug} className={styles.flagship} aria-labelledby={`${project.slug}-title`} tabIndex={-1}>
      <header className={styles.flagshipHead}>
        <p className={styles.shortTitle}>{project.shortTitle}</p>
        <h2 id={`${project.slug}-title`}>{project.title}</h2>
        <p className={styles.kind}>{project.context}</p>
      </header>
      <div className={styles.flagshipFigure}>
        <SceneScrollTrack scenes={[scene]} kind="pass">
          <ScenePreview id={scene} locale={locale} heading="p" />
        </SceneScrollTrack>
      </div>
      <div className={styles.flagshipBody}>
        <p className={styles.description}>{project.summary}</p>
        <Tools names={project.technologies} label={additionalWorkCopy[locale].technologiesLabel} />
        <div className={styles.links}>
          <a className={styles.caseStudyLink} href={localizedHref(`/projects/${project.slug}`, locale)} aria-label={`${caseStudyCta}: ${project.shortTitle}`}>
            <span>{caseStudyCta}</span>
            <Icon name="arrow-right" />
          </a>
          {project.evidenceLinks.map((link) => (
            <OutsideLink key={link.href} href={link.href} label={link.label} project={project.shortTitle} locale={locale} />
          ))}
        </div>
      </div>
    </article>
  );
}

/** A project that is shown by one example. */
function Further({ project, locale }: { project: AdditionalProject; locale: Locale }) {
  const { openProject, technologiesLabel } = additionalWorkCopy[locale];
  return (
    <article id={project.id} className={styles.further} aria-labelledby={`${project.id}-title`} tabIndex={-1}>
      <div className={styles.furtherText}>
        <h2 id={`${project.id}-title`}>{project.title}</h2>
        <p className={styles.kind}>{project.type}</p>
        <p className={styles.description}>{project.description}</p>
        <Tools names={project.technologies} label={technologiesLabel} />
        <div className={styles.links}>
          {project.href
            ? <OutsideLink href={project.href} label={openProject} project={project.title} locale={locale} />
            : <p className={styles.note}>{project.context}</p>}
        </div>
      </div>
      <SceneExample id={additionalScenes[project.id]} locale={locale} heading="h3" />
    </article>
  );
}

/** Every project on one page: a list to scan, then each of them with its drawing. */
export function ProjectsPage({ locale, onLocaleChange }: ProjectsPageProps) {
  const mainRef = useRef<HTMLElement>(null);
  const copy = projectsCopy[locale];
  const flagships = selectedWorkCopy[locale].projects;
  const further = additionalWorkCopy[locale].projects;
  const index = [
    ...flagships.map(({ slug, shortTitle, title, technologies }) => ({ id: slug as string, name: shortTitle, what: title, technologies })),
    ...further.map(({ id, title, type, technologies }) => ({ id: id as string, name: title, what: type, technologies })),
  ];

  // Opens the page at the project its address names, or where a returning reader was.
  usePagePlace(mainRef);

  return (
    <div className={styles.page}>
      <SkipLink locale={locale} targetId="projects-title" />
      <PageNavigation locale={locale} onLocaleChange={onLocaleChange} label={copy.navigationLabel} back={{ href: "/", label: copy.home }} />

      <main ref={mainRef} className={styles.main}>
        <header className={styles.heading}>
          <h1 id="projects-title" tabIndex={-1}>{copy.heading}</h1>
          <p>{copy.introduction}</p>
        </header>

        <nav className={styles.index} aria-label={copy.indexLabel}>
          <ol>
            {index.map(({ id, name, what, technologies }) => (
              <li key={id}>
                {/* The link reaches over its whole row (see the stylesheet). */}
                <a href={`#${id}`} onClick={(event) => followPageLink(event, id)}>{name}</a>
                <span>{what}</span>
                <span className={styles.indexTools}>{technologies.slice(0, TOOLS_IN_INDEX).join(", ")}</span>
                <Icon name="arrow-down" />
              </li>
            ))}
          </ol>
        </nav>

        {flagships.map((project) => <Flagship key={project.slug} project={project} locale={locale} />)}

        <div className={styles.furtherProjects}>
          <SceneStartContext value={atResult}>
            {further.map((project) => <Further key={project.id} project={project} locale={locale} />)}
          </SceneStartContext>
        </div>
      </main>

      <PageFooter locale={locale} back={{ href: "/", label: copy.backHome }} />
    </div>
  );
}
