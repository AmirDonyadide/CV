import { personName } from "../../data/person";
import { localizedHref } from "../../i18n/routing";
import { heroCopy } from "../../sections/Hero/hero.copy";
import type { Locale } from "../../sections/Hero/hero.types";
import styles from "./PageFrame.module.css";

/** The end of the pages about the projects: the way back, and the way to write. */
export function PageFooter({ locale, back }: { locale: Locale; back: { href: string; label: string } }) {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerLinks}>
        <a href={localizedHref(back.href, locale)}>{back.label}</a>
        <a href={localizedHref("/#contact", locale)}>{heroCopy[locale].contact}</a>
      </div>
      <span>{personName}</span>
    </footer>
  );
}
