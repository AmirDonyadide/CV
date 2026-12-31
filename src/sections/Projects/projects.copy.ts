import type { Locale } from "../Hero/hero.types";

export interface ProjectsCopy {
  heading: string;
  introduction: string;
  navigationLabel: string;
  /** Names the list of all projects at the top of the page. */
  indexLabel: string;
  home: string;
  backHome: string;
}

export const projectsCopy: Record<Locale, ProjectsCopy> = {
  en: {
    heading: "Projects",
    introduction: "NL2MAP, SE4G and Landslide each have a case study. The other projects are shown by one example each: choose a step, and the drawing follows.",
    navigationLabel: "Projects navigation",
    indexLabel: "All projects",
    home: "Home",
    backHome: "Back to the homepage",
  },
  de: {
    heading: "Projekte",
    introduction: "NL2MAP, SE4G und Landslide haben je eine eigene Fallstudie. Die übrigen Projekte werden an je einem Beispiel gezeigt: Schritt wählen, und die Zeichnung folgt.",
    navigationLabel: "Navigation der Projektseite",
    indexLabel: "Alle Projekte",
    home: "Startseite",
    backHome: "Zurück zur Startseite",
  },
  it: {
    heading: "Progetti",
    introduction: "NL2MAP, SE4G e Landslide hanno ciascuno un caso studio. Gli altri progetti sono mostrati con un esempio ciascuno: scegli un passaggio e il disegno lo segue.",
    navigationLabel: "Navigazione della pagina dei progetti",
    indexLabel: "Tutti i progetti",
    home: "Home",
    backHome: "Torna alla home",
  },
};
