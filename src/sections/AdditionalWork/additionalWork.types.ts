export type AdditionalProjectId = "landsat" | "layeralterator" | "poliyoga" | "classifier";

export interface AdditionalProject {
  id: AdditionalProjectId;
  number: string;
  title: string;
  type: string;
  description: string;
  technologies: string[];
  href?: string;
  context?: string;
}

export interface AdditionalWorkCopy {
  heading: string;
  /** Label of the button that shows a project's illustrated example. */
  exampleLabel: string;
  openProject: string;
  projectIndexLabel: string;
  technologiesLabel: string;
  projects: AdditionalProject[];
}
