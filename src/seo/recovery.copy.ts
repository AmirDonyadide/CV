import type { Locale } from "../sections/Hero/hero.types.ts";

/** What a page says when one of its scripts has not arrived. */
export const recoveryCopy: Record<Locale, { message: string; reload: string }> = {
  en: { message: "Part of this page could not be loaded. Here is its content in short.", reload: "Reload page" },
  de: { message: "Ein Teil dieser Seite konnte nicht geladen werden. Hier steht ihr Inhalt in Kurzform.", reload: "Seite neu laden" },
  it: { message: "Una parte di questa pagina non è stata caricata. Qui trovi il contenuto in breve.", reload: "Ricarica la pagina" },
};
