import { localizedHref, supportedLocales } from "../../i18n/routing";
import { heroCopy } from "../../sections/Hero/hero.copy";
import type { Locale } from "../../sections/Hero/hero.types";
import { ThemeSwitch } from "../../theme/ThemeSwitch";
import styles from "./PageFrame.module.css";

interface PageNavigationProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  /** Names the navigation for a screen reader. */
  label: string;
  /** The way back from this page: the first link, and the last to go when the window gets narrow. */
  back: { href: string; label: string };
}

/** The header of the pages about the projects: the index and the case studies. */
export function PageNavigation({ locale, onLocaleChange, label, back }: PageNavigationProps) {
  const copy = heroCopy[locale];
  return (
    <header className={styles.siteHeader}>
      <nav className={styles.navigation} aria-label={label}>
        <a className={styles.brand} href={localizedHref("/", locale)} aria-label={copy.homeLabel}>AMIR</a>

        <div className={styles.primaryLinks}>
          <a href={localizedHref(back.href, locale)}>{back.label}</a>
          <a className={styles.contactLink} href={localizedHref("/#contact", locale)}>{copy.contact}</a>
          <a className={styles.quickCv} href={localizedHref("/cv", locale)}>{copy.quickCv}</a>
        </div>

        <div className={styles.languagePicker} role="group" aria-label={copy.languageLabel}>
          {supportedLocales.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={locale === item}
              className={locale === item ? styles.languageActive : undefined}
              onClick={() => onLocaleChange(item)}
            >
              {item.toUpperCase()}
            </button>
          ))}
        </div>
        <div className={styles.themeSwitch}><ThemeSwitch locale={locale} /></div>
      </nav>
    </header>
  );
}
