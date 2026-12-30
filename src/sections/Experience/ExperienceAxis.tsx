import type { CSSProperties } from "react";
import { axisYears, jobPeriods, periodOnAxis, studyPeriods, type Period } from "./experience.geometry";
import type { ExperienceCopy, StudyId } from "./experience.types";
import styles from "./Experience.module.css";

const place = (period: Period) => {
  const { top, height } = periodOnAxis(period);
  return { "--top": top, "--height": height } as CSSProperties;
};

/** The jobs and the degrees on one time axis, to scale. The job being read is marked (useExperienceTimeline). */
export function ExperienceAxis({ copy }: { copy: ExperienceCopy }) {
  return (
    <div className={styles.axis} role="img" aria-label={copy.axisLabel}>
      {axisYears.map(({ year, top }) => <span key={year} className={styles.year} style={{ "--top": top } as CSSProperties}>{year}</span>)}
      {(Object.keys(studyPeriods) as StudyId[]).map((id) => (
        <span key={id} className={styles.study} style={place(studyPeriods[id])}><b>{copy.studies[id]}</b></span>
      ))}
      {copy.roles.map((role) => (
        <span key={role.id} className={styles.job} style={place(jobPeriods[role.id])} data-job={role.id} data-experience-node={role.id}>
          <b>{role.axisLabel}</b>
        </span>
      ))}
    </div>
  );
}
