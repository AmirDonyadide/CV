import type { flagshipSlugs } from "../../data/projects";

export type ProjectSlug = (typeof flagshipSlugs)[number];

export interface ProjectEvidenceLink {
  label: string;
  href: string;
}

export interface FlagshipProject {
  slug: ProjectSlug;
  shortTitle: string;
  title: string;
  context: string;
  summary: string;
  role: string;
  technologies: string[];
  /** The one checked fact of the project that a reader should not miss. */
  finding: string;
  evidenceLinks: ProjectEvidenceLink[];
}

export interface SelectedWorkCopy {
  heading: string;
  /** Accessible name of the stage that holds the project illustrations. */
  illustrationsLabel: string;
  caseStudyCta: string;
  /** Leads to the page with every project. `{count}` is filled in. */
  allProjects: string;
  /** Stands under that link, with the `{names}` of the projects that are found there only. */
  furtherProjects: string;
  fields: {
    role: string;
    technologies: string;
  };
  projects: FlagshipProject[];
}
