import type { caseStudySlugs } from "../../data/projects";

export type ProjectSlug = (typeof caseStudySlugs)[number];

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
  /** Heads that list where it names kinds of work and not tools. */
  technologiesLabel?: string;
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
  fields: {
    role: string;
    technologies: string;
  };
  /** Every project with a case study, in the order of the inventory (src/data/projects.ts). The homepage shows the first three. */
  projects: FlagshipProject[];
}
