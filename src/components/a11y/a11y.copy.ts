import type { Locale } from "../../sections/Hero/hero.types";

/** The first link of every page. */
export const skipLabels: Record<Locale, string> = {
  en: "Skip to main content",
  de: "Zum Hauptinhalt springen",
  it: "Vai al contenuto principale",
};

/** Said of a link that opens a new tab. Its arrow shows the same to the eye. */
export const newTabLabels: Record<Locale, string> = {
  en: "opens in a new tab",
  de: "öffnet in neuem Tab",
  it: "si apre in una nuova scheda",
};
