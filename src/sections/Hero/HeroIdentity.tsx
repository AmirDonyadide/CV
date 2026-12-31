import { personName } from "../../data/person";
import type { HeroCopy } from "./hero.types";
import { Icon } from "../../components/icons/Icon";
import styles from "./Hero.module.css";

interface HeroIdentityProps {
  copy: HeroCopy;
  cvHref: string;
  /** Format and language of the downloadable CV, shown so the file is no surprise. */
  cvDetail: string;
  onExploreWork: () => void;
}

export function HeroIdentity({ copy, cvHref, cvDetail, onExploreWork }: HeroIdentityProps) {
  return (
    <div className={styles.identity} data-hero-identity>
      <h1 id="hero-title" tabIndex={-1}>
        {personName.split(" ").map((part) => <span key={part}>{part}</span>)}
      </h1>
      <p className={styles.role}>{copy.role}</p>
      <p className={styles.tagline}>{copy.tagline}</p>
      <div className={styles.actions} data-hero-actions>
        <a
          className={styles.primaryAction}
          href="#projects"
          onClick={(event) => {
            event.preventDefault();
            onExploreWork();
          }}
        >
          <span>{copy.exploreWork}</span>
          <Icon name="arrow-right" />
        </a>
        <a className={styles.secondaryAction} href={cvHref} download>
          <span className={styles.actionLabel}>
            <span>{copy.downloadCv}</span>{" "}
            <small>{cvDetail}</small>
          </span>
          <Icon name="download" />
        </a>
      </div>
    </div>
  );
}
