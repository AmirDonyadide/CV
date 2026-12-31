import { useRef } from "react";
import { newTabLabels } from "../../components/a11y/a11y.copy";
import { SkipLink } from "../../components/a11y/SkipLink";
import { Icon } from "../../components/icons/Icon";
import { PageFooter } from "../../components/page-frame/PageFooter";
import { PageNavigation } from "../../components/page-frame/PageNavigation";
import { homeProjects } from "../../data/projects";
import { localizedHref } from "../../i18n/routing";
import { followPageLink, usePagePlace } from "../../motion/usePagePlace";
import { SceneExample, ScenePreview, loadScene } from "../../scenes/SceneRenderer";
import { SceneScrollTrack } from "../../scenes/SceneScrollTrack";
import { SceneStartContext } from "../../scenes/sceneStart";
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

/** The examples open on their result: seen in passing, it says the most. The steps lead back to the start. */
const atResult = () => 1;

/** Loads the drawing that the first window may already show, so it does not come in over a placeholder. */
export const loadFirstScene = () => loadScene(projectPreviews[homeProjects[0]]);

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

/** The drawing of a project with a case study. It plays while it crosses the window, as on the homepage. */
function PassingPreview({ project, locale }: { project: FlagshipProject; locale: Locale }) {
  const scene = projectPreviews[project.slug];
  return (
    <SceneScrollTrack scenes={[scene]} kind="pass">
      <ScenePreview id={scene} locale={locale} heading="p" />
    </SceneScrollTrack>
  );
}

/** A project that the homepage shows as well, over the whole width. */
function Flagship({ project, locale }: { project: FlagshipProject; locale: Locale }) {
  return (
    <article id={project.slug} className={styles.flagship} aria-labelledby={`${project.slug}-title`} tabIndex={-1}>
      <header className={styles.flagshipHead}>
        <p className={styles.shortTitle}>{project.shortTitle}</p>
        <h2 id={`${project.slug}-title`}>{project.title}</h2>
        <p className={styles.kind}>{project.context}</p>
      </header>
      <div className={styles.flagshipFigure}>
        <PassingPreview project={project} locale={locale} />
      </div>
      <div className={styles.flagshipBody}>
        <p className={styles.description}>{project.summary}</p>
        <Tools names={project.technologies} label={project.technologiesLabel ?? additionalWorkCopy[locale].technologiesLabel} />
        <CaseStudyLinks project={project} locale={locale} />
      </div>
    </article>
  );
}

/** Another project with a case study: half as wide, one of two beside each other. */
function OtherCaseStudy({ project, locale }: { project: FlagshipProject; locale: Locale }) {
  return (
    <article id={project.slug} className={styles.further} aria-labelledby={`${project.slug}-title`} tabIndex={-1}>
      <div className={styles.furtherText}>
        <p className={styles.shortTitle}>{project.shortTitle}</p>
        <h3 id={`${project.slug}-title`}>{project.title}</h3>
        <p className={styles.kind}>{project.context}</p>
        <p className={styles.description}>{project.summary}</p>
        <Tools names={project.technologies} label={additionalWorkCopy[locale].technologiesLabel} />
        <CaseStudyLinks project={project} locale={locale} />
      </div>
      <PassingPreview project={project} locale={locale} />
    </article>
  );
}

/** A project that is shown by one example. */
function Further({ project, locale }: { project: AdditionalProject; locale: Locale }) {
  const { openProject, technologiesLabel } = additionalWorkCopy[locale];
  return (
    <article id={project.id} className={styles.further} aria-labelledby={`${project.id}-title`} tabIndex={-1}>
      <div className={styles.furtherText}>
        <h3 id={`${project.id}-title`}>{project.title}</h3>
        <p className={styles.kind}>{project.type}</p>
        <p className={styles.description}>{project.description}</p>
        <Tools names={project.technologies} label={technologiesLabel} />
        <div className={styles.links}>
          {project.href
            ? <OutsideLink href={project.href} label={openProject} project={project.title} locale={locale} />
            : <p className={styles.note}>{project.context}</p>}
        </div>
      </div>
      <SceneExample id={additionalScenes[project.id]} locale={locale} heading="h4" />
    </article>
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

        {caseStudies.slice(0, homeProjects.length).map((project) => <Flagship key={project.slug} project={project} locale={locale} />)}

        <section aria-labelledby="other-projects-title">
          <h2 id="other-projects-title" className={styles.otherProjects}>{copy.otherProjects}</h2>
          <div className={styles.furtherProjects}>
            {caseStudies.slice(homeProjects.length).map((project) => <OtherCaseStudy key={project.slug} project={project} locale={locale} />)}
            <SceneStartContext value={atResult}>
              {further.map((project) => <Further key={project.id} project={project} locale={locale} />)}
            </SceneStartContext>
          </div>
        </section>
      </main>

      <PageFooter locale={locale} back={{ href: "/", label: copy.backHome }} />
    </div>
  );
}
