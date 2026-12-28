import type { Locale } from "../../sections/Hero/hero.types";
import { newTabLabels } from "./a11y.copy";
import styles from "./a11y.module.css";

/** Follows the text of a link that opens a new tab, for a screen reader. */
export function NewTabNote({ locale }: { locale: Locale }) {
  return <span className={styles.srOnly}> ({newTabLabels[locale]})</span>;
}
