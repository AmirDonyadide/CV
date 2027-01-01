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
    introduction: "Nine projects, each with an illustrated example. Some lead on to a case study, and in others you choose the steps of the drawing right here.",
    navigationLabel: "Projects navigation",
    indexLabel: "All projects",
    home: "Home",
    backHome: "Back to the homepage",
  },
  de: {
    heading: "Projekte",
    introduction: "Neun Projekte, jedes mit einem illustrierten Beispiel. Einige führen weiter zu einer Fallstudie, bei anderen wählen Sie die Schritte der Zeichnung gleich hier.",
    navigationLabel: "Navigation der Projektseite",
    indexLabel: "Alle Projekte",
    home: "Startseite",
    backHome: "Zurück zur Startseite",
  },
  it: {
    heading: "Progetti",
    introduction: "Nove progetti, ciascuno con un esempio illustrato. Alcuni portano a un caso studio, in altri scegli i passaggi del disegno direttamente qui.",
    navigationLabel: "Navigazione della pagina dei progetti",
    indexLabel: "Tutti i progetti",
    home: "Home",
    backHome: "Torna alla home",
  },
};
