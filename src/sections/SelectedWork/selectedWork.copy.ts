import { homeProjects } from "../../data/projects.ts";
import type { Locale } from "../Hero/hero.types";
import type { FlagshipProject, SelectedWorkCopy } from "./selectedWork.types";

/** The simulation model behind the dashboard. It is the work of Fraunhofer ISI and not of this site's author. */
export const FORECAST_MODEL = "https://github.com/fraunhofer-isi/forecast-sites";

const technologies = {
  safe: ["Python"],
  nl2map: ["Python", "Scikit-learn", "GeoPandas", "Shapely"],
  se4g: ["Python", "Dash", "Flask", "Plotly", "Folium", "GeoPandas", "PostgreSQL / PostGIS"],
  landslide: ["QGIS", "Random Forest", "Remote sensing", "Python", "OpenLayers", "WebGIS"],
};

// "Remote sensing" names a discipline, not a product, so it is the one entry that is translated.
const landslideTechnologies = (remoteSensing: string) =>
  technologies.landslide.map((technology) => technology === "Remote sensing" ? remoteSensing : technology);

export const selectedWorkCopy: Record<Locale, SelectedWorkCopy> = {
  en: {
    heading: "Selected Work",
    illustrationsLabel: "Project illustrations",
    caseStudyCta: "View project",
    allProjects: "View all {count} projects",
    fields: { role: "Role", technologies: "Stack" },
    projects: [
      {
        slug: "safe-geocoding",
        shortTitle: "Geocoding Pipeline",
        title: "Locating Addresses",
        context: "Leibniz Institute for Financial Research SAFE · Geospatial data engineering",
        role: "Geospatial Data Engineer",
        technologies: technologies.safe,
        technologiesLabel: "Skills",
        finding: "In the example, two towns share a street and a number. The postcode tells them apart, and the unit stays unresolved.",
        evidenceLinks: [],
        summary: "At SAFE, I work on preparing company addresses for geocoding and checking location data. The example here is independent of that work: I built it for this portfolio, with invented addresses."
      },
      {
        slug: "forecast-sites",
        shortTitle: "FORECAST-sites",
        title: "Industrial data dashboard",
        context: "IIP, Karlsruhe Institute of Technology · Interactive dashboard development",
        role: "Dashboard developer · Model by Fraunhofer ISI",
        technologies: ["Interactive map", "Linked charts", "Exploration of model outputs"],
        technologiesLabel: "Focus",
        finding: "I built the dashboard. The model behind the outputs is by Fraunhofer ISI, and I did not design the scenarios.",
        evidenceLinks: [
          { label: "Underlying model · Fraunhofer ISI", href: FORECAST_MODEL }
        ],
        summary: "At KIT’s IIP, I built an interactive dashboard for exploring outputs from Fraunhofer ISI’s FORECAST-sites model. The interface connects industrial sites on a map with charts that update as users change their selection."
      },
      {
        slug: "nl2map",
        shortTitle: "NL2MAP",
        title: "Map operations from language",
        context: "MSc thesis · University of Bonn + Politecnico di Milano",
        role: "Thesis author · Developer of the study interface and model pipeline",
        technologies: technologies.nl2map,
        finding: "The prompts come from a web study of 824 map pairs, each an original and a generalized version of the same buildings.",
        evidenceLinks: [
          { label: "Open study", href: "https://amirdonyadide.github.io/Thesis_UserStudy/" },
          { label: "Study source code", href: "https://github.com/AmirDonyadide/Thesis_UserStudy" }
        ],
        summary: "People describe map changes in plain language; map software needs a named operation. My thesis predicts the generalization operator and its parameters from a written prompt, then applies the operation to the geometry."
      },
      {
        slug: "se4g",
        shortTitle: "SE4G",
        title: "Olympic venue hazard dashboard",
        context: "Geoinformatics course project",
        role: "Developer · Four-person team",
        technologies: technologies.se4g,
        finding: "Users pick a municipality, read 15 flood-risk indicators on a map and in charts, and export the tables as CSV.",
        evidenceLinks: [
          { label: "Source code", href: "https://github.com/AmirDonyadide/SE4G" }
        ],
        summary: "A dashboard of ISPRA IdroGEO flood-risk indicators for Italian municipalities, built around the venues of the Milano Cortina 2026 Winter Olympics. Dash front end, Flask API, PostGIS database."
      },
      {
        slug: "landslide",
        shortTitle: "Landslide",
        title: "Landslide susceptibility mapping",
        context: "MSc GIS course project · Province of Bergamo, Italy",
        role: "Contributor · Three-person team",
        technologies: technologies.landslide,
        finding: "On 345 test points the overall accuracy is 0.69. The map flagged 118 of the 195 landslide points.",
        evidenceLinks: [
          { label: "Open WebGIS", href: "https://amirdonyadide.github.io/GIS-Course-Polimi-2024/" },
          { label: "Source code", href: "https://github.com/AmirDonyadide/GIS-Course-Polimi-2024" }
        ],
        summary: "Random Forest landslide susceptibility for a 56 km² area in the province of Bergamo, from DTM-derived terrain, DUSAF land use, NDVI, and buffers, with resident counts for each susceptibility class."
      }
    ]
  },
  de: {
    heading: "Ausgewählte Projekte",
    illustrationsLabel: "Projektillustrationen",
    caseStudyCta: "Projekt ansehen",
    allProjects: "Alle {count} Projekte ansehen",
    fields: { role: "Rolle", technologies: "Stack" },
    projects: [
      {
        slug: "safe-geocoding",
        shortTitle: "Geocoding Pipeline",
        title: "Adressen verorten",
        context: "Leibniz Institute for Financial Research SAFE · Geodaten-Engineering",
        role: "Data Engineer für Geodaten",
        technologies: technologies.safe,
        technologiesLabel: "Kenntnisse",
        finding: "Im Beispiel gibt es Straße und Hausnummer in zwei Orten. Die Postleitzahl unterscheidet sie, und die Einheit bleibt offen.",
        evidenceLinks: [],
        summary: "Bei SAFE arbeite ich daran, Unternehmensadressen für die Geokodierung aufzubereiten und Standortdaten zu prüfen. Das Beispiel hier ist davon unabhängig: Ich habe es für dieses Portfolio entwickelt, mit erfundenen Adressen."
      },
      {
        slug: "forecast-sites",
        shortTitle: "FORECAST-sites",
        title: "Dashboard für Industriedaten",
        context: "IIP, Karlsruher Institut für Technologie · Entwicklung interaktiver Dashboards",
        role: "Dashboard-Entwickler · Modell vom Fraunhofer ISI",
        technologies: ["Interaktive Karte", "Verknüpfte Diagramme", "Erkundung von Modellergebnissen"],
        technologiesLabel: "Schwerpunkte",
        finding: "Ich habe das Dashboard entwickelt. Das Modell hinter den Ergebnissen stammt vom Fraunhofer ISI, und die Szenarien habe ich nicht entworfen.",
        evidenceLinks: [
          { label: "Zugrunde liegendes Modell · Fraunhofer ISI", href: FORECAST_MODEL }
        ],
        summary: "Am IIP des KIT habe ich ein interaktives Dashboard entwickelt, mit dem sich Ergebnisse des Modells FORECAST-sites vom Fraunhofer ISI erkunden lassen. Es verbindet Industriestandorte auf einer Karte mit Diagrammen, die der Auswahl folgen."
      },
      {
        slug: "nl2map",
        shortTitle: "NL2MAP",
        title: "Kartenoperationen aus natürlicher Sprache",
        context: "Masterarbeit · Universität Bonn + Politecnico di Milano",
        role: "Autor der Masterarbeit · Entwickler von Studienoberfläche und Modell-Pipeline",
        technologies: technologies.nl2map,
        finding: "Die Prompts stammen aus einer Webstudie mit 824 Kartenpaaren: dieselben Gebäude, einmal im Original und einmal generalisiert.",
        evidenceLinks: [
          { label: "Studie öffnen", href: "https://amirdonyadide.github.io/Thesis_UserStudy/" },
          { label: "Quellcode der Studie", href: "https://github.com/AmirDonyadide/Thesis_UserStudy" }
        ],
        summary: "Menschen beschreiben Kartenänderungen in Alltagssprache; Kartensoftware benötigt eine eindeutig benannte Operation. Meine Masterarbeit sagt den Generalisierungsoperator und seine Parameter aus einem geschriebenen Prompt vorher und wendet die Operation anschließend auf die Geometrie an."
      },
      {
        slug: "se4g",
        shortTitle: "SE4G",
        title: "Gefährdungs-Dashboard für Olympia-Standorte",
        context: "Geoinformatik-Kursprojekt",
        role: "Entwickler · Vierköpfiges Team",
        technologies: technologies.se4g,
        finding: "Gemeinde wählen, 15 Hochwasserrisiko-Indikatoren auf der Karte und in Diagrammen ablesen, Tabellen als CSV exportieren.",
        evidenceLinks: [
          { label: "Quellcode", href: "https://github.com/AmirDonyadide/SE4G" }
        ],
        summary: "Dashboard mit Hochwasserrisiko-Indikatoren von ISPRA IdroGEO für italienische Gemeinden, mit Schwerpunkt auf den Austragungsorten der Olympischen Winterspiele Milano Cortina 2026. Dash-Frontend, Flask-API, PostGIS-Datenbank."
      },
      {
        slug: "landslide",
        shortTitle: "Landslide",
        title: "Suszeptibilität für Hangrutschungen",
        context: "GIS-Kursprojekt im Masterstudium · Provinz Bergamo, Italien",
        role: "Mitwirkender · Dreiköpfiges Team",
        technologies: landslideTechnologies("Fernerkundung"),
        finding: "Bei 345 Testpunkten liegt die Gesamtgenauigkeit bei 0,69. Die Karte erkannte 118 der 195 Rutschungspunkte.",
        evidenceLinks: [
          { label: "WebGIS öffnen", href: "https://amirdonyadide.github.io/GIS-Course-Polimi-2024/" },
          { label: "Quellcode", href: "https://github.com/AmirDonyadide/GIS-Course-Polimi-2024" }
        ],
        summary: "Hangrutschungssuszeptibilität mit Random Forest für ein 56 km² großes Gebiet in der Provinz Bergamo: DGM-Geländeparameter, DUSAF-Landnutzung, NDVI und Puffer, dazu Einwohnerzahlen je Suszeptibilitätsklasse."
      }
    ]
  },
  it: {
    heading: "Progetti selezionati",
    illustrationsLabel: "Illustrazioni dei progetti",
    caseStudyCta: "Vedi il progetto",
    allProjects: "Vedi tutti e {count} i progetti",
    fields: { role: "Ruolo", technologies: "Stack" },
    projects: [
      {
        slug: "safe-geocoding",
        shortTitle: "Geocoding Pipeline",
        title: "Localizzare indirizzi",
        context: "Leibniz Institute for Financial Research SAFE · Data engineering geospaziale",
        role: "Data engineer geospaziale",
        technologies: technologies.safe,
        technologiesLabel: "Competenze",
        finding: "Nell’esempio, due località hanno la stessa via e lo stesso numero. Il codice postale le distingue, e l’unità resta da individuare.",
        evidenceLinks: [],
        summary: "Presso SAFE lavoro alla preparazione di indirizzi aziendali per il geocoding e alla verifica dei dati di localizzazione. L’esempio mostrato qui è indipendente da quel lavoro: l’ho realizzato per questo portfolio, con indirizzi inventati."
      },
      {
        slug: "forecast-sites",
        shortTitle: "FORECAST-sites",
        title: "Dashboard di dati industriali",
        context: "IIP, Karlsruhe Institute of Technology · Sviluppo di dashboard interattive",
        role: "Sviluppatore della dashboard · Modello del Fraunhofer ISI",
        technologies: ["Mappa interattiva", "Grafici collegati", "Esplorazione dei risultati del modello"],
        technologiesLabel: "Ambiti",
        finding: "Ho sviluppato la dashboard. Il modello che ha calcolato i risultati è del Fraunhofer ISI, e gli scenari non li ho progettati io.",
        evidenceLinks: [
          { label: "Modello di base · Fraunhofer ISI", href: FORECAST_MODEL }
        ],
        summary: "All’IIP del KIT ho sviluppato una dashboard interattiva per esplorare i risultati del modello FORECAST-sites del Fraunhofer ISI. L’interfaccia collega i siti industriali su una mappa a grafici che seguono la selezione dell’utente."
      },
      {
        slug: "nl2map",
        shortTitle: "NL2MAP",
        title: "Operazioni cartografiche dal linguaggio naturale",
        context: "Tesi magistrale · Università di Bonn + Politecnico di Milano",
        role: "Autore della tesi · Sviluppatore dell’interfaccia dello studio e della pipeline del modello",
        technologies: technologies.nl2map,
        finding: "I prompt vengono da uno studio online con 824 coppie di mappe: gli stessi edifici, nella versione originale e in quella generalizzata.",
        evidenceLinks: [
          { label: "Apri lo studio", href: "https://amirdonyadide.github.io/Thesis_UserStudy/" },
          { label: "Codice dello studio", href: "https://github.com/AmirDonyadide/Thesis_UserStudy" }
        ],
        summary: "Le persone descrivono le modifiche a una mappa con parole comuni; il software cartografico richiede un’operazione precisa. La mia tesi predice l’operatore di generalizzazione e i suoi parametri da un prompt scritto, poi applica l’operazione alla geometria."
      },
      {
        slug: "se4g",
        shortTitle: "SE4G",
        title: "Dashboard di pericolosità per le sedi olimpiche",
        context: "Progetto per un corso di geoinformatica",
        role: "Sviluppatore · Team di quattro persone",
        technologies: technologies.se4g,
        finding: "Si sceglie un comune, si leggono 15 indicatori di rischio alluvione su mappa e grafici e si esportano le tabelle in CSV.",
        evidenceLinks: [
          { label: "Codice", href: "https://github.com/AmirDonyadide/SE4G" }
        ],
        summary: "Dashboard di indicatori di rischio alluvione ISPRA IdroGEO per i comuni italiani, incentrata sulle sedi delle Olimpiadi invernali Milano Cortina 2026. Frontend Dash, API Flask, database PostGIS."
      },
      {
        slug: "landslide",
        shortTitle: "Landslide",
        title: "Suscettibilità alle frane",
        context: "Progetto del corso magistrale di GIS · Provincia di Bergamo, Italia",
        role: "Membro di un team di tre persone",
        technologies: landslideTechnologies("Telerilevamento"),
        finding: "Su 345 punti di test l’accuratezza complessiva è 0,69. La mappa ha individuato 118 dei 195 punti di frana.",
        evidenceLinks: [
          { label: "Apri il WebGIS", href: "https://amirdonyadide.github.io/GIS-Course-Polimi-2024/" },
          { label: "Codice", href: "https://github.com/AmirDonyadide/GIS-Course-Polimi-2024" }
        ],
        summary: "Suscettibilità alle frane con Random Forest per un’area di 56 km² in provincia di Bergamo: parametri derivati dal DTM, uso del suolo DUSAF, NDVI e buffer, con il numero di residenti per classe di suscettibilità."
      }
    ]
  }
};

/** The projects of the homepage, in its order. */
export const homepageProjects = (locale: Locale): FlagshipProject[] =>
  homeProjects.map((slug) => selectedWorkCopy[locale].projects.find((project) => project.slug === slug) as FlagshipProject);
