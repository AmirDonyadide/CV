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
    introduction: "Nine projects, each with an illustrated example that follows your scroll. Open a case study or use the step buttons to inspect an example here.",
    navigationLabel: "Projects navigation",
    indexLabel: "All projects",
    home: "Home",
    backHome: "Back to the homepage",
  },
  de: {
    heading: "Projekte",
    introduction: "Neun Projekte, jedes mit einem illustrierten Beispiel, das dem Scrollen folgt. Öffnen Sie eine Fallstudie oder betrachten Sie ein Beispiel hier mit den Schritttasten.",
    navigationLabel: "Navigation der Projektseite",
    indexLabel: "Alle Projekte",
    home: "Startseite",
    backHome: "Zurück zur Startseite",
  },
  it: {
    heading: "Progetti",
    introduction: "Nove progetti, ciascuno con un esempio illustrato che segue lo scorrimento. Apri un caso studio oppure usa i pulsanti dei passaggi per esplorare un esempio qui.",
    navigationLabel: "Navigazione della pagina dei progetti",
    indexLabel: "Tutti i progetti",
    home: "Home",
    backHome: "Torna alla home",
  },
};
