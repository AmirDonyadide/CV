import type { Locale } from "../Hero/hero.types";

/** The degrees shown beside the jobs, named by their city as in Education. */
export type StudyId = "milan" | "tehran";

export interface ExperienceRole {
  id: "safe" | "iip" | "nova" | "fartak";
  date: string;
  role: string;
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
  /** What the time axis shows, for a reader who cannot see it. */
  axisLabel: string;
  studies: Record<StudyId, string>;
  roles: ExperienceRole[];
}

export type ExperienceCopyByLocale = Record<Locale, ExperienceCopy>;
