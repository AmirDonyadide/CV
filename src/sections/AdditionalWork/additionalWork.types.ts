import type { furtherProjectIds } from "../../data/projects";

export type AdditionalProjectId = (typeof furtherProjectIds)[number];

export interface AdditionalProject {
  id: AdditionalProjectId;
  title: string;
  type: string;
  description: string;
  technologies: string[];
  href?: string;
  context?: string;
}

/** The projects without a case study. They are shown on the Projects page (../Projects). */
export interface AdditionalWorkCopy {
  openProject: string;
  technologiesLabel: string;
  projects: AdditionalProject[];
}
