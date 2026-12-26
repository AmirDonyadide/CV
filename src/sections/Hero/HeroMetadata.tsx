import type { HeroCopy } from "./hero.types";
import styles from "./Hero.module.css";

interface HeroMetadataProps {
  labels: HeroCopy["metadataStates"];
  scrollHint: string;
}

export function HeroMetadata({ labels, scrollHint }: HeroMetadataProps) {
  return (
    <div className={styles.metadata} aria-hidden="true">
      {labels.map(([key, value], index) => (
        <p
          className={index === labels.length - 1 ? styles.metadataFinal : undefined}
          data-state-label={index}
          key={key}
        >
          <span>{key}</span>
          <strong>{value}</strong>
        </p>
      ))}
      <span className={styles.scrollHint}>
        {scrollHint}
        <svg viewBox="0 0 12 16" focusable="false">
          <path d="M6 1v13M1.5 9.5 6 14l4.5-4.5" />
        </svg>
      </span>
    </div>
  );
}
