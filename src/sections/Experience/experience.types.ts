import type { Locale } from "../Hero/hero.types";

/** The degrees shown beside the jobs, named by their city as in Education. */
export type StudyId = "milan" | "tehran";

export interface ExperienceRole {
  id: "safe" | "iip" | "nova" | "fartak";
  date: string;
  /** The work itself. */
  role: string;
  /** How the position is classed in employment, where that has another name than the work. It stands below the title, smaller. */
  employment?: string;
  organization: string;
  location?: string;
  responsibilities: string[];
  focus: string[];
  current?: boolean;
  /** Short name on the time axis. */
  axisLabel: string;
}

export interface ExperienceCopy {
  heading: string;
  /** Leads into a role's `employment`. */
  employedAs: string;
  /** Stands for today, in the date of a job that goes on and beside its open end on the axis. */
  present: string;
  /** Length of a job that is over: `{n}` whole months. */
  months: string;
  /** What the time axis shows, for a reader who cannot see it. It names the first and the last year that is marked. */
  axisLabel: (firstYear: number, lastYear: number) => string;
  studies: Record<StudyId, string>;
  roles: ExperienceRole[];
}

export type ExperienceCopyByLocale = Record<Locale, ExperienceCopy>;
