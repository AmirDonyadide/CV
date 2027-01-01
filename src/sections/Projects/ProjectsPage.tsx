import { useRef, type ReactNode } from "react";
import { newTabLabels } from "../../components/a11y/a11y.copy";
import { SkipLink } from "../../components/a11y/SkipLink";
import { Icon } from "../../components/icons/Icon";
import { Parts, partsOf } from "../../components/parts/Parts";
import { PageFooter } from "../../components/page-frame/PageFooter";
import { PageNavigation } from "../../components/page-frame/PageNavigation";
import { homeProjects } from "../../data/projects";
import { localizedHref } from "../../i18n/routing";
import { followPageLink, usePagePlace } from "../../motion/usePagePlace";
import { SceneExample, ScenePreview, loadScene } from "../../scenes/SceneRenderer";
import { SceneScrollTrack } from "../../scenes/SceneScrollTrack";
import { additionalScenes, projectPreviews } from "../../scenes/scenes.registry";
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

/** What the list at the top names of a project: three tools, or two kinds of work, which are longer. All of it stands with the project itself. */
const shortList = ({ technologies, technologiesLabel }: { technologies: readonly string[]; technologiesLabel?: string }) =>
  technologies.slice(0, technologiesLabel ? 2 : 3).join(", ");

/** Loads the drawing that the first window may already show, so it does not come in over a placeholder. */
export const loadFirstScene = () => loadScene(projectPreviews[homeProjects[0]]);

function Tools({ names, label }: { names: readonly string[]; label: string }) {
  return (
    <div className={styles.tools}><Parts items={names} label={label} list /></div>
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

/** The way on from a project with a case study: to that page, and to what stands elsewhere. */
function CaseStudyLinks({ project, locale }: { project: FlagshipProject; locale: Locale }) {
  const { caseStudyCta } = selectedWorkCopy[locale];
  return (
    <div className={styles.links}>
      <a className={styles.caseStudyLink} href={localizedHref(`/projects/${project.slug}`, locale)} aria-label={`${caseStudyCta}: ${project.shortTitle}`}>
        <span>{caseStudyCta}</span>
        <Icon name="arrow-right" />
      </a>
      {project.evidenceLinks.map((link) => (
        <OutsideLink key={link.href} href={link.href} label={link.label} project={project.shortTitle} locale={locale} />
      ))}
    </div>
  );
}

interface ProjectProps {
  id: string;
  /** Over the title: the project's short name, or what kind of project it is where the title is its name. */
  label: string;
  title: string;
  /** Where it was done. */
  context?: string;
  description: string;
  tools: readonly string[];
  toolsLabel: string;
  /** The way on: a case study, a repository, or a word on why there is neither. */
  links: ReactNode;
  drawing: ReactNode;
}

/** One project. All of them have the same place, the same size and the same parts; only their texts are as long as they are. */
function Project({ id, label, title, context, description, tools, toolsLabel, links, drawing }: ProjectProps) {
  return (
    <article id={id} className={styles.project} aria-labelledby={`${id}-title`} tabIndex={-1}>
      <header className={styles.projectHead}>
        <p className={styles.label}>{label}</p>
        <h2 id={`${id}-title`}>{title}</h2>
        {context ? <div className={styles.context}><Parts items={partsOf(context)} /></div> : null}
      </header>
      <div className={styles.projectFigure}>{drawing}</div>
      <div className={styles.projectBody}>
        <p className={styles.description}>{description}</p>
        <Tools names={tools} label={toolsLabel} />
        {links}
      </div>
    </article>
  );
}

/** A project with a case study. Its drawing plays while it crosses the window, as on the homepage. */
function CaseStudyProject({ project, locale }: { project: FlagshipProject; locale: Locale }) {
  const scene = projectPreviews[project.slug];
  return (
    <Project
      id={project.slug}
      label={project.shortTitle}
      title={project.title}
      context={project.context}
      description={project.summary}
      tools={project.technologies}
      toolsLabel={project.technologiesLabel ?? additionalWorkCopy[locale].technologiesLabel}
      links={<CaseStudyLinks project={project} locale={locale} />}
      drawing={(
        <SceneScrollTrack scenes={[scene]} kind="pass">
          <ScenePreview id={scene} locale={locale} heading="p" />
        </SceneScrollTrack>
      )}
    />
  );
}

/** One full example, following scroll with step buttons that can also hold it still. */
function ExampleProject({ project, locale }: { project: AdditionalProject; locale: Locale }) {
  const { openProject, technologiesLabel } = additionalWorkCopy[locale];
  const scene = additionalScenes[project.id];
  return (
    <Project
      id={project.id}
      label={project.type}
      title={project.title}
      description={project.description}
      tools={project.technologies}
      toolsLabel={technologiesLabel}
      links={(
        <div className={styles.links}>
          {project.href
            ? <OutsideLink href={project.href} label={openProject} project={project.title} locale={locale} />
            : <p className={styles.note}>{project.context}</p>}
        </div>
      )}
      drawing={(
        <SceneScrollTrack scenes={[scene]} kind="pass" stepNavigation="in-place">
          <SceneExample id={scene} locale={locale} heading="h3" />
        </SceneScrollTrack>
      )}
    />
  );
}

/** Every project on one page: a list to scan, then each of them with its drawing. */
export function ProjectsPage({ locale, onLocaleChange }: ProjectsPageProps) {
  const mainRef = useRef<HTMLElement>(null);
  const copy = projectsCopy[locale];
  const caseStudies = selectedWorkCopy[locale].projects;
  const further = additionalWorkCopy[locale].projects;
  const index = [
    ...caseStudies.map((project) => ({ id: project.slug as string, name: project.shortTitle, what: project.title, tools: shortList(project) })),
    ...further.map((project) => ({ id: project.id as string, name: project.title, what: project.type, tools: shortList(project) })),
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
            {index.map(({ id, name, what, tools }) => (
              <li key={id}>
                {/* The link reaches over its whole row (see the stylesheet). */}
                <a href={`#${id}`} onClick={(event) => followPageLink(event, id)}>{name}</a>
                <span>{what}</span>
                <span className={styles.indexTools}>{tools}</span>
                <Icon name="arrow-down" />
              </li>
            ))}
          </ol>
        </nav>

        {caseStudies.map((project) => <CaseStudyProject key={project.slug} project={project} locale={locale} />)}
        {further.map((project) => <ExampleProject key={project.id} project={project} locale={locale} />)}
      </main>

      <PageFooter locale={locale} back={{ href: "/", label: copy.backHome }} />
    </div>
  );
}
