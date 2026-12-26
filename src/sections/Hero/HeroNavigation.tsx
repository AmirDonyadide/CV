import { useEffect, useRef, useState } from "react";
import { localizedHref } from "../../i18n/routing";
import type { HeroCopy, HeroNavigationTarget, Locale } from "./hero.types";
import { useSiteHeader } from "./useSiteHeader";
import styles from "./Hero.module.css";

interface HeroNavigationProps {
  copy: HeroCopy;
  heroRef: React.RefObject<HTMLElement | null>;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  onSkipIntro: () => void;
  onNavigate: (target: HeroNavigationTarget) => void;
}

const locales: Locale[] = ["en", "de", "it"];

const sectionLinks: ReadonlyArray<{
  target: Exclude<HeroNavigationTarget, "hero">;
  label: keyof Pick<HeroCopy, "work" | "experience" | "journey" | "stack" | "contact">;
}> = [
  { target: "projects", label: "work" },
  { target: "experience", label: "experience" },
  { target: "journey", label: "journey" },
  { target: "technical-stack", label: "stack" },
  { target: "contact", label: "contact" },
];

export function HeroNavigation({
  copy,
  heroRef,
  locale,
  onLocaleChange,
  onSkipIntro,
  onNavigate,
}: HeroNavigationProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { activeTarget, hidden, holdHidden, introAvailable, pastHero } = useSiteHeader(heroRef);

  useEffect(() => {
    if (!menuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const navigate = (target: HeroNavigationTarget) => {
    setMenuOpen(false);
    holdHidden();
    onNavigate(target);
  };

  const skipIntro = () => {
    setMenuOpen(false);
    onSkipIntro();
  };

  const renderSectionLinks = () => sectionLinks.map(({ target, label }) => (
    <a
      key={target}
      href={`#${target}`}
      aria-current={activeTarget === target ? "location" : undefined}
      onClick={(event) => {
        event.preventDefault();
        navigate(target);
      }}
    >
      {copy[label]}
    </a>
  ));

  return (
    <header
      className={styles.header}
      data-past-hero={pastHero ? "true" : undefined}
      data-hidden={hidden && !menuOpen ? "true" : undefined}
    >
      <nav className={styles.navigation} aria-label={copy.navLabel}>
        <a
          className={styles.brand}
          href="#hero"
          aria-label={copy.homeLabel}
          onClick={(event) => {
            event.preventDefault();
            navigate("hero");
          }}
        >
          AMIR
        </a>

        <div className={styles.desktopLinks}>{renderSectionLinks()}</div>

        <div className={styles.navUtilities}>
          <div className={styles.languagePicker} role="group" aria-label={copy.languageLabel}>
            {locales.map((item) => (
              <button
                type="button"
                key={item}
                className={item === locale ? styles.languageActive : undefined}
                aria-pressed={item === locale}
                onClick={() => onLocaleChange(item)}
              >
                {item.toUpperCase()}
              </button>
            ))}
          </div>

          {introAvailable ? (
            <button className={styles.skipIntro} type="button" onClick={skipIntro}>
              {copy.skipIntro}
            </button>
          ) : null}

          <a className={styles.quickCv} href={localizedHref("/cv", locale)}>
            {copy.quickCv}
          </a>

          <button
            ref={menuButtonRef}
            className={styles.menuButton}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? copy.closeMenu : copy.menu}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">
              <path d={menuOpen ? "M5 5l14 14M19 5 5 19" : "M4 8h16M4 16h16"} />
            </svg>
          </button>
        </div>

        <div id="mobile-navigation" className={styles.mobilePanel} hidden={!menuOpen}>
          {renderSectionLinks()}
          {introAvailable ? (
            <button type="button" onClick={skipIntro}>
              {copy.skipIntro}
            </button>
          ) : null}
          <div className={styles.mobileLanguages} role="group" aria-label={copy.languageLabel}>
            {locales.map((item) => (
              <button
                type="button"
                key={item}
                aria-pressed={item === locale}
                onClick={() => { onLocaleChange(item); setMenuOpen(false); }}
              >
                {item.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
}
