import { useEffect, useRef, useState } from "react";
import { Icon } from "../../components/icons/Icon";
import { localizedHref } from "../../i18n/routing";
import { HEADER_ROW_QUERY } from "../../motion/layoutMode";
import { ThemeSwitch } from "../../theme/ThemeSwitch";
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
  const navRef = useRef<HTMLElement>(null);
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

  // The links in a row and the menu take turns as the window changes its width. A control that has the
  // focus is then taken off the page, and the focus with it. It goes to the same control in the other
  // form, or to the menu button that now leads to it.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    let focused: HTMLElement | null = null;
    // Followed on the whole page: a link of the menu that was used is gone before the focus arrives elsewhere.
    const onFocusIn = (event: FocusEvent) => {
      focused = event.target instanceof HTMLElement && nav.contains(event.target) ? event.target : null;
    };
    const onFocusOut = (event: FocusEvent) => {
      // Without a new place the control was taken away, or the window lost the focus: then it still counts.
      if (!(event.relatedTarget instanceof Node)) return;
      focused = null;
      // Like any disclosure the menu closes behind a focus that has left it, so it covers nothing further on.
      if (!nav.contains(event.relatedTarget)) setMenuOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !nav.contains(event.target)) focused = null;
    };
    const row = window.matchMedia(HEADER_ROW_QUERY);
    const onChange = () => {
      setMenuOpen(false);
      const lost = focused;
      const now = document.activeElement;
      if (!lost || lost.offsetParent !== null || (now && now !== lost && now !== document.body)) return;
      const twin = Array.from(nav.querySelectorAll<HTMLElement>(`[data-nav="${lost.dataset.nav}"]`)).find((control) => control.offsetParent !== null);
      (twin ?? (menuButtonRef.current?.offsetParent ? menuButtonRef.current : nav.querySelector<HTMLElement>("a")))?.focus({ preventScroll: true });
    };
    document.addEventListener("focusin", onFocusIn);
    nav.addEventListener("focusout", onFocusOut);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    row.addEventListener("change", onChange);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      nav.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("pointerdown", onPointerDown);
      row.removeEventListener("change", onChange);
    };
  }, []);

  // The menu closes with the link that was used in it. The focus waits on the menu button until the page
  // has arrived and its heading takes it: if the visitor stops the page on the way, it is not lost.
  const closeMenu = () => {
    if (menuOpen) menuButtonRef.current?.focus({ preventScroll: true });
    setMenuOpen(false);
  };

  const navigate = (target: HeroNavigationTarget) => {
    closeMenu();
    holdHidden();
    onNavigate(target);
  };

  const skipIntro = () => {
    closeMenu();
    onSkipIntro();
  };

  const renderSectionLinks = () => sectionLinks.map(({ target, label }) => (
    <a
      key={target}
      data-nav={target}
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
      <nav ref={navRef} className={styles.navigation} aria-label={copy.navLabel}>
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
                data-nav={`language-${item}`}
                className={item === locale ? styles.languageActive : undefined}
                aria-pressed={item === locale}
                onClick={() => onLocaleChange(item)}
              >
                {item.toUpperCase()}
              </button>
            ))}
          </div>

          {/* In view in every window: it stays in the bar where the languages move into the menu. */}
          <ThemeSwitch locale={locale} />

          {introAvailable ? (
            <button className={styles.skipIntro} type="button" data-nav="skip-intro" onClick={skipIntro}>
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
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>

        <div id="mobile-navigation" className={styles.mobilePanel} hidden={!menuOpen}>
          {renderSectionLinks()}
          {introAvailable ? (
            <button type="button" data-nav="skip-intro" onClick={skipIntro}>
              {copy.skipIntro}
            </button>
          ) : null}
          <div className={styles.mobileLanguages} role="group" aria-label={copy.languageLabel}>
            {locales.map((item) => (
              <button
                type="button"
                key={item}
                data-nav={`language-${item}`}
                aria-pressed={item === locale}
                onClick={() => {
                  onLocaleChange(item);
                  setMenuOpen(false);
                  // The menu closes with this button in it: the focus goes back to the button that opened it.
                  menuButtonRef.current?.focus();
                }}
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
