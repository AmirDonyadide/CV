import type { ExperienceRole, StudyId } from "./experience.types";

// The time axis beside the jobs, drawn to scale: a job is as long as it lasted, jobs held at the same time
// stand side by side, and the degrees stand next to the jobs that fell into them.

/** A year and its month, 1 to 12. */
type Month = readonly [year: number, month: number];
export interface Period {
  from: Month;
  /** Null while it goes on: it is then drawn to the end of the axis. */
  to: Month | null;
}

export const jobPeriods: Record<ExperienceRole["id"], Period> = {
  safe: { from: [2026, 8], to: null },
  iip: { from: [2025, 7], to: [2026, 3] },
  nova: { from: [2025, 7], to: [2025, 12] },
  fartak: { from: [2021, 5], to: [2021, 9] },
};

export const studyPeriods: Record<StudyId, Period> = {
  milan: { from: [2023, 9], to: [2026, 3] },
  tehran: { from: [2018, 9], to: [2022, 7] },
};

const now = new Date();
/** The axis ends with this month, so the job that goes on grows with it. It never ends before the last month written here. */
const AXIS: { from: Month; to: Month } = {
  from: [2018, 7],
  to: now.getFullYear() > 2026 ? [now.getFullYear(), now.getMonth() + 1] : [2026, 12],
};

/** Months from the start of year 0 to the start of a month. */
const startOf = ([year, month]: Month) => year * 12 + month - 1;
const axisStart = startOf(AXIS.from);
const axisLength = startOf(AXIS.to) + 1 - axisStart;

/** Share of the axis at which a moment stands, counted from the top: the newest is at the top, as in the list of jobs. */
const shareAt = (month: number) => 1 - (month - axisStart) / axisLength;

/** Where a period stands on the axis, as shares of its height. A period runs from the first day of its first month to the last of its last. */
export function periodOnAxis({ from, to }: Period): { top: number; height: number } {
  const top = to ? shareAt(startOf(to) + 1) : 0;
  return { top, height: shareAt(startOf(from)) - top };
}

/** The years marked on the axis, each at its first of January. */
export const axisYears = Array.from({ length: AXIS.to[0] - AXIS.from[0] }, (_, index) => AXIS.to[0] - index)
  .map((year) => ({ year, top: shareAt(year * 12) }));
