import { useRef } from "react";
import type { Locale } from "../Hero/hero.types";
import { ExperienceAxis } from "./ExperienceAxis";
import { experienceCopy } from "./experience.copy";
import { jobPeriods, monthsOf } from "./experience.geometry";
import type { ExperienceRole } from "./experience.types";
import { Onward } from "./Onward";
import { useExperienceTimeline } from "./useExperienceTimeline";
import styles from "./Experience.module.css";

interface ExperienceProps {
  locale: Locale;
}

export function Experience({ locale }: ExperienceProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const copy = experienceCopy[locale];

  // How long the bar on the axis is, in words. A job that goes on has no length yet.
  const length = (id: ExperienceRole["id"]) => {
    const months = monthsOf(jobPeriods[id]);
    return months === null ? null : <span>{copy.months.replace("{n}", String(months))}</span>;
  };

  useExperienceTimeline({ sectionRef });

  return (
    <section id="experience" ref={sectionRef} className={styles.section} aria-labelledby="experience-title">
      <header className={styles.sectionHeader}>
        <h2 id="experience-title" tabIndex={-1}>{copy.heading}</h2>
      </header>

      <div className={styles.timeline}>
        <div className={styles.axisColumn}>
          <ExperienceAxis copy={copy} />
        </div>

        <div className={styles.stories}>
          {copy.roles.map((role) => (
            <article
              key={role.id}
              className={styles.story}
              data-experience-story={role.id}
              data-lit
              aria-current={role.current ? "true" : undefined}
              aria-labelledby={`${role.id}-experience-title`}
            >
              <p className={styles.period}>
                {/* The same mark as on the axis, also where the axis is not shown. */}
                {jobPeriods[role.id].to === null ? <Onward className={styles.goesOn} /> : null}
                <time>{role.date}</time>{length(role.id)}
              </p>
              <h3 id={`${role.id}-experience-title`}>{role.role}</h3>
              <p className={styles.organization}>{role.organization}</p>
              {role.employment && <p className={styles.employment}>{copy.employedAs} {role.employment}</p>}
              {role.location && <p className={styles.location}>{role.location}</p>}
              <ul className={styles.responsibilities}>
                {role.responsibilities.map((responsibility) => (
                  <li key={responsibility}>{responsibility}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
