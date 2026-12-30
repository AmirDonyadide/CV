import type { Locale } from "../Hero/hero.types";
import type { ProjectSlug } from "../SelectedWork/selectedWork.types";

export interface CaseStudyLink {
  label: string;
  href: string;
}

export interface CaseStudyDataItem {
  label: string;
  detail: string;
}

export interface CaseStudyMethodStep {
  title: string;
  detail: string;
}

/** A count that is drawn to scale. */
export interface CaseStudyCount {
  label: string;
  value: number;
}

/**
 * What the results of a case study open with: the one thing the project produced that can be
 * checked. It has the form its content has: a question, counts side by side, or one count and
 * what is missing from its whole.
 */
export interface CaseStudyFinding {
  statement: string;
  /** Quoted as it was asked, in English, whatever the page's language. */
  question?: string;
  /** Counts that may overlap, each measured from the same zero line. */
  counts?: CaseStudyCount[];
  /** Two counts that make up one whole: what was found, and what was missed. */
  split?: [found: CaseStudyCount, missed: CaseStudyCount];
  note: string;
}

export interface ProjectCaseStudyCopy {
  slug: ProjectSlug;
  shortTitle: string;
  title: string;
  context: string;
  summary: string;
  problem: string[];
  contribution: string[];
  data: CaseStudyDataItem[];
  method: CaseStudyMethodStep[];
  finding: CaseStudyFinding;
  outputs: string[];
  technologies: string[];
  /** Introduces the illustrated examples in the "How it works" section. */
  examplesIntro: string;
  links: CaseStudyLink[];
  nextSlug: ProjectSlug;
  nextTitle: string;
}

export interface CaseStudyUiCopy {
  navigationLabel: string;
  homeLabel: string;
  allWork: string;
  contact: string;
  quickCv: string;
  languageLabel: string;
  problem: string;
  contribution: string;
  data: string;
  method: string;
  results: string;
  technology: string;
  projectLinks: string;
  nextProject: string;
  backToWork: string;
}

export type CaseStudiesByLocale = Record<Locale, Record<ProjectSlug, ProjectCaseStudyCopy>>;
