import type { Locale } from "../sections/Hero/hero.types";
import { themeStore } from "./theme";
import { MOON, SUN } from "./themeGlyphs";
import { useTheme } from "./useTheme";
import styles from "./ThemeSwitch.module.css";

/** What the switch turns on. A screen reader adds whether it is on or off. */
const names: Readonly<Record<Locale, string>> = { en: "Light theme", de: "Helle Darstellung", it: "Tema chiaro" };

/**
 * One switch with both of its states in view: a sun and a moon, and a frame around the one that is on. The
 * frame and the filled glyph tell the state without colour.
 */
export function ThemeSwitch({ locale }: { locale: Locale }) {
  const light = useTheme() === "light";
  return (
    <button
      type="button"
      role="switch"
      className={styles.switch}
      aria-checked={light}
      aria-label={names[locale]}
      title={names[locale]}
      data-nav="theme"
      onClick={() => themeStore().choose(light ? "dark" : "light")}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" data-on={light ? "" : undefined}><path d={SUN} /></svg>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" data-on={light ? undefined : ""}><path d={MOON} /></svg>
    </button>
  );
}
