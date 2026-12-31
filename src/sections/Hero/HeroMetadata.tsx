import type { HeroCopy, Locale } from "./hero.types";
import { Icon } from "../../components/icons/Icon";
import { formatNumber } from "../../i18n/formatNumber";
import { DETOUR } from "./hero.valley";
import styles from "./Hero.module.css";

interface HeroMetadataProps {
  locale: Locale;
  phases: HeroCopy["phases"];
  detour: string;
  scrollHint: string;
}

/**
 * Names the part of the scene that is on show, with a mark for each of the three. Which one it is
 * stands on the section (`data-phase`), so a change of part does not render anything. The scene is
 * described in words elsewhere, so none of this is read out.
 */
export function HeroMetadata({ locale, phases, detour, scrollHint }: HeroMetadataProps) {
  return (
    <div className={styles.metadata} aria-hidden="true">
      <div className={styles.phases}>
        <span className={styles.phaseMarks}><i /><i /><i /></span>
        <span className={styles.phaseNames}>
          {phases.map((phase) => <strong key={phase}>{phase}</strong>)}
          {/* What the picture has shown once the route is complete. */}
          <em>{detour.replace("{ratio}", formatNumber(DETOUR, locale, 1))}</em>
        </span>
      </div>
      <span className={styles.scrollHint}>
        {scrollHint}
        <Icon name="arrow-down" />
      </span>
    </div>
  );
}
