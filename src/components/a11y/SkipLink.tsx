import type { MouseEvent } from "react";
import type { Locale } from "../../sections/Hero/hero.types";
import { skipLabels } from "./a11y.copy";
import styles from "./a11y.module.css";

interface SkipLinkProps {
  locale: Locale;
  /** The heading the main content begins with. It has to accept the focus (`tabIndex={-1}`). */
  targetId: string;
  /** Goes there in the page's own way, for a page that cannot simply jump. */
  onFollow?: () => void;
}

/** The first stop of the Tab key on every page: past the header, to the main heading. It shows itself while it has the focus. */
export function SkipLink({ locale, targetId, onFollow }: SkipLinkProps) {
  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (onFollow) {
      onFollow();
      return;
    }
    const target = document.getElementById(targetId);
    target?.scrollIntoView({ block: "center", behavior: "auto" });
    target?.focus({ preventScroll: true });
  };
  return <a className={styles.skipLink} href={`#${targetId}`} onClick={follow}>{skipLabels[locale]}</a>;
}
