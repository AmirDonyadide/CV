import { Icon } from "../../components/icons/Icon";
import type { GlyphName } from "../../components/icons/glyphs";
import type { Locale } from "../Hero/hero.types";
import { technicalStackCopy } from "./technicalStack.copy";
import styles from "./TechnicalStack.module.css";

// One glyph from the geospatial family per skill group, keyed by group id.
const groupGlyphs: Record<string, GlyphName> = {
  programming: "code",
  geospatial: "cartography",
  "data-ml": "machine-learning",
  web: "webgis",
  engineering: "data-pipeline",
};

interface TechnicalStackProps {
  locale: Locale;
}

export function TechnicalStack({ locale }: TechnicalStackProps) {
  const copy = technicalStackCopy[locale];

  return (
    <section id="technical-stack" className={styles.section} aria-labelledby="technical-stack-title">
      <header className={styles.sectionHeader}>
        <h2 id="technical-stack-title" tabIndex={-1}>{copy.heading}</h2>
      </header>

      <div className={styles.stack} role="group" aria-label={copy.groupLabel}>
        <div className={styles.throughline} aria-hidden="true">
          {copy.groups.map((group) => <span key={group.id} />)}
        </div>

        {copy.groups.map((group) => (
          <article
            key={group.id}
            className={styles.group}
            data-group={group.id}
            aria-labelledby={`${group.id}-stack-title`}
          >
            <header>
              {groupGlyphs[group.id] ? <Icon className={styles.groupGlyph} name={groupGlyphs[group.id]} /> : null}
              <span>{group.number}</span>
              <h3 id={`${group.id}-stack-title`}>{group.title}</h3>
            </header>

            <ul className={styles.skillList}>
              {group.skills.map((skill, index) => (
                <li key={skill} data-emphasis={index === 0 ? "true" : undefined}>{skill}</li>
              ))}
            </ul>

            <p className={styles.evidence}>
              <span>{copy.evidenceLabel}</span>
              {group.evidence}
            </p>
          </article>
        ))}
      </div>

    </section>
  );
}
