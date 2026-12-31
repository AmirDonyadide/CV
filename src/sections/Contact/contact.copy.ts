import type { Locale } from "../Hero/hero.types";

export interface ContactCopy {
  heading: string;
  invitation: string;
  linkedIn: string;
  github: string;
  downloadCv: string;
  downloadDetail: string;
  navigationLabel: string;
  footer: string;
}

export const contactCopy: Record<Locale, ContactCopy> = {
  en: {
    heading: "Contact",
    invitation: "If you have spatial data that needs a pipeline, a model or a map, or a question about one of these projects, write to me.",
    linkedIn: "LinkedIn",
    github: "GitHub",
    downloadCv: "Download CV",
    downloadDetail: "PDF · English",
    navigationLabel: "Contact links",
    footer: "Geospatial Data & Software Engineer",
  },
  de: {
    heading: "Kontakt",
    invitation: "Sie haben Geodaten, die eine Pipeline, ein Modell oder eine Karte brauchen, oder eine Frage zu einem dieser Projekte? Schreiben Sie mir.",
    linkedIn: "LinkedIn",
    github: "GitHub",
    downloadCv: "Lebenslauf herunterladen",
    downloadDetail: "PDF · Deutsch",
    navigationLabel: "Kontaktlinks",
    footer: "Ingenieur für Geodaten und Software",
  },
  it: {
    heading: "Contatti",
    invitation: "Hai dati spaziali che richiedono una pipeline, un modello o una mappa, oppure una domanda su uno di questi progetti? Scrivimi.",
    linkedIn: "LinkedIn",
    github: "GitHub",
    downloadCv: "Scarica il CV",
    downloadDetail: "PDF · Italiano",
    navigationLabel: "Link di contatto",
    footer: "Ingegnere di dati geospaziali e software",
  },
};
