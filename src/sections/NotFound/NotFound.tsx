import { SkipLink } from "../../components/a11y/SkipLink";
import { personName } from "../../data/person";
import { coordinateMark } from "../../geometry/coordinateMark";
import { localizedHref } from "../../i18n/routing";
import { ThemeSwitch } from "../../theme/ThemeSwitch";
import type { Locale } from "../Hero/hero.types";
import styles from "./NotFound.module.css";

// The hero's coordinate mark at a smaller size: same arms, ring and centre.
const mark = coordinateMark(34);

interface NotFoundProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}

const copy: Record<Locale, {
  code: string;
  heading: string;
  message: string;
  brand: string;
  home: string;
  quickCv: string;
  navigation: string;
  language: string;
}> = {
  en: {
    code: "Coordinate not found · 404",
    heading: "This route ends here.",
    message: "Try the portfolio or Quick CV.",
    brand: `${personName} — home`,
    home: "Return home",
    quickCv: "Quick CV",
    navigation: "Page not found navigation",
    language: "Language",
  },
  de: {
    code: "Koordinate nicht gefunden · 404",
    heading: "Diese Route endet hier.",
    message: "Weiter zum Portfolio oder Kurzprofil.",
    brand: `${personName} – Startseite`,
    home: "Zur Startseite",
    quickCv: "Kurzprofil",
    navigation: "Navigation der Fehlerseite",
    language: "Sprache",
  },
  it: {
    code: "Coordinata non trovata · 404",
    heading: "Questo percorso termina qui.",
    message: "Vai al portfolio o al CV in breve.",
    brand: `${personName} — home`,
    home: "Torna alla home",
    quickCv: "CV in breve",
    navigation: "Navigazione della pagina non trovata",
    language: "Lingua",
  },
};

const locales: Locale[] = ["en", "de", "it"];

export function NotFound({ locale, onLocaleChange }: NotFoundProps) {
  const content = copy[locale];

  return (
    <div className={styles.page}>
      <SkipLink locale={locale} targetId="not-found-title" />
      <header className={styles.header}>
        <nav className={styles.navigation} aria-label={content.navigation}>
          <a className={styles.brand} href={localizedHref("/", locale)} aria-label={content.brand}>AMIR</a>
          <div className={styles.languages} role="group" aria-label={content.language}>
            {locales.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={locale === item}
                onClick={() => onLocaleChange(item)}
              >
                {item.toUpperCase()}
              </button>
            ))}
          </div>
          <ThemeSwitch locale={locale} />
        </nav>
      </header>

      <main className={styles.main}>
        <svg className={styles.coordinate} viewBox="-36 -36 72 72" aria-hidden="true" focusable="false">
          <path d={mark.arms} />
          <circle className={styles.coordinateRing} r={mark.ring} />
          <circle className={styles.coordinateCentre} r={mark.centre} />
        </svg>
        <p className={styles.eyebrow}>{content.code}</p>
        <h1 id="not-found-title" tabIndex={-1}>{content.heading}</h1>
        <p className={styles.message}>{content.message}</p>
        <div className={styles.actions}>
          <a className={styles.primaryAction} href={localizedHref("/", locale)}>{content.home}</a>
          <a className={styles.secondaryAction} href={localizedHref("/cv", locale)}>{content.quickCv}</a>
        </div>
      </main>
    </div>
  );
}
