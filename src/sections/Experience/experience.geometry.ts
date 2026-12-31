import type { ExperienceRole, StudyId } from "./experience.types";

// The time axis beside the jobs, drawn to scale: a job is as long as it lasted, jobs held at the same time
// stand side by side, and the degrees stand next to the jobs that fell into them.

/** A year and its month, 1 to 12. */
type Month = readonly [year: number, month: number];
export interface Period {
  from: Month;
  /** Null while it goes on: it is then drawn to today and no further. */
  to: Month | null;
}

export const jobPeriods: Record<ExperienceRole["id"], Period> = {
  safe: { from: [2026, 8], to: null },
  iip: { from: [2025, 7], to: [2026, 3] },
  nova: { from: [2025, 7], to: [2025, 12] },
  fartak: { from: [2021, 5], to: [2021, 9] },
};

/** Months from the first day of a job to its last, or null while it goes on: its length is not known yet. */
export const monthsOf = ({ from, to }: Period) => (to ? (to[0] - from[0]) * 12 + to[1] - from[1] + 1 : null);

export const studyPeriods: Record<StudyId, Period> = {
  milan: { from: [2023, 9], to: [2026, 3] },
  tehran: { from: [2018, 9], to: [2022, 7] },
};

/** The years whose beginnings are always marked. From 2027 on the axis goes on with the calendar. */
const FIRST_YEAR = 2018;
const LAST_YEAR = 2027;

/** Months from the start of year 0 to the start of a month. */
const startOf = ([year, month]: Month) => year * 12 + month - 1;
/** The same measure for a day: the part of its month that is over counts with it. */
const momentOf = (day: Date) => {
  const [year, month] = [day.getFullYear(), day.getMonth()];
  return year * 12 + month + (day.getDate() - 1) / new Date(year, month + 1, 0).getDate();
};

export interface TimeAxis {
  /** The marked years, newest first, each with the share of the axis at which its first of January stands. */
  years: { year: number; top: number }[];
  /** Where a period stands, as shares of the axis's height. It runs from the first day of its first month to the last of its last, or to today. */
  place: (period: Period) => { top: number; height: number };
}

/**
 * The axis as it is on a day. It begins with 2018 and ends with the later of two moments: the start of 2027,
 * or today. The stretch between today and the start of 2027 stays empty, because nothing is known about it.
 */
export function timeAxis(day: Date): TimeAxis {
  const today = momentOf(day);
  const start = FIRST_YEAR * 12;
  const end = Math.max(LAST_YEAR * 12, today);
  // Counted from the top: the newest is at the top, as in the list of jobs.
  const shareAt = (moment: number) => 1 - (moment - start) / (end - start);
  const lastYear = Math.floor(end / 12);

  return {
    years: Array.from({ length: lastYear - FIRST_YEAR + 1 }, (_, index) => lastYear - index).map((year) => ({ year, top: shareAt(year * 12) })),
    place: ({ from, to }) => {
      const top = shareAt(to ? startOf(to) + 1 : today);
      return { top, height: shareAt(startOf(from)) - top };
    },
  };
}
