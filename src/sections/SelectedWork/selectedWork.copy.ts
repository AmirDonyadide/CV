import type { Locale } from "../Hero/hero.types";
import type { SelectedWorkCopy } from "./selectedWork.types";

const technologies = {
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
    furtherProjects: "Also there: {names}",
    fields: { role: "Role", technologies: "Stack" },
    projects: [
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
    furtherProjects: "Auch dort: {names}",
    fields: { role: "Rolle", technologies: "Stack" },
    projects: [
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
    furtherProjects: "Lì trovi anche: {names}",
    fields: { role: "Ruolo", technologies: "Stack" },
    projects: [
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
