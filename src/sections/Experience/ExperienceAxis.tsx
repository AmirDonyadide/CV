import { useState, type CSSProperties } from "react";
import { jobPeriods, studyPeriods, timeAxis, type Period } from "./experience.geometry";
import type { ExperienceCopy, StudyId } from "./experience.types";
import { Onward } from "./Onward";
import styles from "./Experience.module.css";

/** The jobs and the degrees on one time axis, to scale. The job being read is marked (useExperienceTimeline). */
export function ExperienceAxis({ copy }: { copy: ExperienceCopy }) {
  const [axis] = useState(() => timeAxis(new Date()));
  const place = (period: Period) => {
    const { top, height } = axis.place(period);
    return { "--top": top, "--height": height } as CSSProperties;
  };

  return (
    <div className={styles.axis} role="img" aria-label={copy.axisLabel(axis.years[axis.years.length - 1].year, axis.years[0].year)}>
      {axis.years.map(({ year, top }) => <span key={year} className={styles.year} style={{ "--top": top } as CSSProperties}>{year}</span>)}
      {(Object.keys(studyPeriods) as StudyId[]).map((id) => (
        <span key={id} className={styles.study} style={place(studyPeriods[id])}><b>{copy.studies[id]}</b></span>
      ))}
      {copy.roles.map((role) => {
        const goesOn = jobPeriods[role.id].to === null;
        return (
          <span
            key={role.id}
            className={styles.job}
            style={place(jobPeriods[role.id])}
            data-job={role.id}
            data-goes-on={goesOn ? "" : undefined}
            data-experience-node={role.id}
          >
            {goesOn ? <Onward className={styles.onward} /> : null}
            <b>{goesOn ? <i>{copy.present}</i> : null}<span>{role.axisLabel}</span></b>
          </span>
        );
      })}
    </div>
  );
}
