import type { HeroCopy } from "./hero.types";
import { Icon } from "../../components/icons/Icon";
import styles from "./Hero.module.css";

interface HeroMetadataProps {
  phases: HeroCopy["phases"];
  scrollHint: string;
}

/**
 * Names the part of the scene that is on show, with a mark for each of the three. Which one it is
 * stands on the section (`data-phase`), so a change of part does not render anything. The scene is
 * described in words elsewhere, so none of this is read out.
 */
export function HeroMetadata({ phases, scrollHint }: HeroMetadataProps) {
  return (
    <div className={styles.metadata} aria-hidden="true">
      <div className={styles.phases}>
        <span className={styles.phaseMarks}><i /><i /><i /></span>
        <span className={styles.phaseNames}>
          {phases.map((phase) => <strong key={phase}>{phase}</strong>)}
        </span>
      </div>
      <span className={styles.scrollHint}>
        {scrollHint}
        <Icon name="arrow-down" />
      </span>
    </div>
  );
}
