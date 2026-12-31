import type { Locale } from "../Hero/hero.types";

export interface ProjectsCopy {
  heading: string;
  introduction: string;
  /** Heads the projects after those that the homepage shows as well. */
  otherProjects: string;
  navigationLabel: string;
  /** Names the list of all projects at the top of the page. */
  indexLabel: string;
  home: string;
  backHome: string;
}

export const projectsCopy: Record<Locale, ProjectsCopy> = {
  en: {
    heading: "Projects",
    introduction: "The first five projects have a case study of their own. The last four are shown by one example each: choose a step, and the drawing follows.",
    otherProjects: "Other projects",
    navigationLabel: "Projects navigation",
    indexLabel: "All projects",
    home: "Home",
    backHome: "Back to the homepage",
  },
  de: {
    heading: "Projekte",
    introduction: "Die ersten fünf Projekte haben je eine eigene Fallstudie. Die letzten vier werden an je einem Beispiel gezeigt: Schritt wählen, und die Zeichnung folgt.",
    otherProjects: "Weitere Projekte",
    navigationLabel: "Navigation der Projektseite",
    indexLabel: "Alle Projekte",
    home: "Startseite",
    backHome: "Zurück zur Startseite",
  },
  it: {
    heading: "Progetti",
    introduction: "I primi cinque progetti hanno ciascuno un caso studio. Gli ultimi quattro sono mostrati con un esempio ciascuno: scegli un passaggio e il disegno lo segue.",
    otherProjects: "Altri progetti",
    navigationLabel: "Navigazione della pagina dei progetti",
    indexLabel: "Tutti i progetti",
    home: "Home",
    backHome: "Torna alla home",
  },
};
