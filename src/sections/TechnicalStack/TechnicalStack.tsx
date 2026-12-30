import type { Locale } from "../Hero/hero.types";
import { technicalStackCopy } from "./technicalStack.copy";
import styles from "./TechnicalStack.module.css";

interface TechnicalStackProps {
  locale: Locale;
}

/** The skills as an index: a tool is looked up in one column, and the projects that use it stand beside it. */
export function TechnicalStack({ locale }: TechnicalStackProps) {
  const copy = technicalStackCopy[locale];

  return (
    <section id="technical-stack" className={styles.section} aria-labelledby="technical-stack-title">
      <header className={styles.sectionHeader}>
        <h2 id="technical-stack-title" tabIndex={-1}>{copy.heading}</h2>
        <p>{copy.intro}</p>
      </header>

      <div className={styles.index} role="group" aria-label={copy.groupLabel}>
        {copy.groups.map((group) => (
          <section key={group.id} className={styles.group} aria-labelledby={`${group.id}-stack-title`}>
            <h3 id={`${group.id}-stack-title`}>{group.title}</h3>
            <ul>
              {group.lines.map(({ tools, usedIn }) => (
                <li key={tools[0]}>
                  <strong>{tools.join(", ")}</strong>
                  {usedIn.length > 0 ? <span>{usedIn.join(", ")}</span> : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
