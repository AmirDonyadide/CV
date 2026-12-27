import type { Locale } from "../Hero/hero.types";
import type { ProjectSlug } from "../SelectedWork/selectedWork.types";
import type { CaseStudiesByLocale, CaseStudyUiCopy, ProjectCaseStudyCopy } from "./projectCaseStudy.types";

const english: Record<ProjectSlug, ProjectCaseStudyCopy> = {
  nl2map: {
    slug: "nl2map",
    number: "01",
    shortTitle: "NL2MAP",
    title: "Map operations from language",
    context: "MSc thesis · University of Bonn + Politecnico di Milano",
    summary: "My MSc thesis infers map generalization operations from short written prompts. A web study collected the prompts; a Python pipeline predicts the operator and its parameters, then applies the operation to the geometry.",
    problem: [
      "People describe map changes in everyday language; cartographic software needs explicit operations such as removal, merging, or simplification.",
      "Closing that gap takes two steps: recognizing which operation a prompt asks for, then applying it to the geometry. The pipeline does both in sequence: a classifier predicts the operation, and a geometry step carries it out."
    ],
    contribution: [
      "Thesis author. I built the web study interface (HTML, CSS, JavaScript; responses saved through Google Apps Script) and the Python pipeline: data preparation, model training, evaluation, and applying the predicted operation to the geometry.",
      "Supervised by Jan-Henrik Haunert and Daniele Oxoli (University of Bonn, Politecnico di Milano)."
    ],
    data: [
      { label: "Maps", detail: "824 pairs of original and generalized building footprints, as GeoJSON and PNG." },
      { label: "Language", detail: "Participants’ answers to one question per pair: which prompt would produce the generalized map?" }
    ],
    method: [
      { title: "Collect", detail: "Show an original and a generalized map side by side and ask for the prompt that would produce the change." },
      { title: "Represent", detail: "Combine a text embedding of each prompt with geometric features." },
      { title: "Classify", detail: "Predict the generalization operator and its parameters with scikit-learn models." },
      { title: "Apply", detail: "Run the predicted operation on the geometry to produce a generalized map." },
      { title: "Evaluate", detail: "Test the trained models; the thesis reports the results." }
    ],
    outputs: [
      "Web study interface serving 824 building-map pairs (public repository).",
      "Python pipeline that predicts the operator and its parameters from a prompt, then applies the operation to the geometry.",
      "Limits: the study page opens the participant form, which needed an access key. The model code is in a private repository, and its results are reported in the thesis."
    ],
    technologies: ["Python", "Scikit-learn", "GeoPandas", "Shapely", "JavaScript", "GeoJSON"],
    evidenceIntro: "Pair 1069 from the study set, redrawn from its source GeoJSON at one extent and scale. It is a stimulus shown to participants, not output from the trained pipeline.",
    evidence: [
      { visual: "nl2map-input", src: "/assets/projects/evidence/nl2map-input-1069.png", alt: "Original building map from NL2MAP study pair 1069", title: "Original map", caption: "Original building footprints, 441 polygons.", featured: true },
      {
        visual: "nl2map-generalized",
        src: "/assets/projects/evidence/nl2map-generalized-1069.png",
        alt: "Generalized building map from NL2MAP study pair 1069",
        title: "Generalized map",
        caption: "Generalized version shown beside it, 441 polygons.",
        featured: true
      }
    ],
    links: [
      { label: "Open study", href: "https://amirdonyadide.github.io/Thesis_UserStudy/", kind: "study" },
      { label: "Study source code", href: "https://github.com/AmirDonyadide/Thesis_UserStudy", kind: "repository" }
    ],
    nextSlug: "se4g",
    nextTitle: "SE4G"
  },
  se4g: {
    slug: "se4g",
    number: "02",
    shortTitle: "SE4G",
    title: "Olympic venue hazard dashboard",
    context: "Geoinformatics course project",
    summary: "A dashboard of ISPRA IdroGEO flood-risk indicators for Italian municipalities, built around the venues of the Milano Cortina 2026 Winter Olympics. Dash front end, Flask API, PostGIS database.",
    problem: [
      "Visitors, residents, and planners at the 2026 Winter Olympics need flood information for the host municipalities. Our team’s requirements: pick a city, read its indicators on a map and in charts, and download the tables."
    ],
    contribution: [
      "Developer in a four-person course team. My commits up to the June 2024 release cover the Dash interface (city, parameter, and chart selection, Folium map, CSV export), the Flask API, and the PostGIS setup script.",
      "Teammates added the user-report feature in later commits. The requirements and design documents are team work."
    ],
    data: [
      { label: "Municipalities", detail: "Italian municipal boundaries and 15 flood-risk indicators from the ISPRA IdroGEO API: area, population, families, buildings, and local business units at low, medium, and high risk." },
      { label: "Events", detail: "20 sport and venue records for nine host municipalities." },
      { label: "Reports", detail: "Registered users and the location-tagged reports they submit." }
    ],
    method: [
      { title: "Store", detail: "Load spatial and tabular records into PostgreSQL/PostGIS." },
      { title: "Serve", detail: "Expose cities, indicators, events, users, and reports through Flask." },
      { title: "Connect", detail: "Use Dash callbacks to update Folium maps and Plotly charts by city and parameter." },
      { title: "Export", detail: "Download selected indicator and event tables as CSV." }
    ],
    outputs: [
      "Linked maps, tables, and pie/bar charts with city and parameter selection.",
      "CSV downloads of selected records.",
      "Limits: a course prototype that runs on a local machine, so this page shows a static reconstruction. The released data covers flood risk; the landslide indicators named in the requirements were not added."
    ],
    technologies: ["Python", "Dash", "Flask", "Plotly", "Folium", "GeoPandas", "PostgreSQL", "PostGIS"],
    evidenceIntro: "Static reconstruction of one documented view: Bormio, parameter Building. The counts and the satellite crop come from the original screenshot.",
    evidence: [
      {
        visual: "se4g",
        src: "/assets/projects/evidence/se4g-dashboard.webp",
        alt: "Implemented SE4G dashboard state with city controls, map, table, and pie chart",
        title: "Bormio dashboard",
        caption: "Reconstructed view. The original image is a screenshot of the running app from the design document, p. 14.",
        featured: true
      }
    ],
    links: [
      { label: "Source code", href: "https://github.com/AmirDonyadide/SE4G", kind: "repository" }
    ],
    nextSlug: "landslide",
    nextTitle: "Landslide mapping"
  },
  landslide: {
    slug: "landslide",
    number: "03",
    shortTitle: "Landslide",
    title: "Landslide susceptibility mapping",
    context: "MSc GIS course project · Province of Bergamo, Italy",
    summary: "We mapped landslide susceptibility for a 56 km² area in the province of Bergamo with a Random Forest classifier, counted the residents in each susceptibility class, and published the layers in a WebGIS.",
    problem: [
      "Find where terrain is prone to landslides from ten terrain, land-use, vegetation, and proximity layers, then count the residents in each susceptibility class.",
      "The project covers susceptibility (where slopes are prone to fail) and exposure (who lives there). Hazard (how often) and risk (expected loss) are outside its scope."
    ],
    contribution: [
      "Team of three with Firoozeh Rahimian and Hadi Kheiri; the GIS analysis was team work. I committed and published the project site and its OpenLayers WebGIS."
    ],
    data: [
      { label: "Terrain", detail: "DTM · Slope · Aspect · Plan and profile curvature" },
      { label: "Environment", detail: "DUSAF land use · NDVI · River, road, and fault buffers" },
      { label: "Labels", detail: "Landslide inventory and no-landslide zones for training/testing." },
      { label: "Exposure", detail: "Population raster aligned to susceptibility classes." }
    ],
    method: [
      { title: "Align", detail: "Reproject, clip, and rasterize sources; derive terrain variables and build a virtual raster." },
      { title: "Train", detail: "Prepare training/test points; classify with Random Forest in QGIS/Dzetsaka." },
      { title: "Map", detail: "Derive a 0–100 score for the landslide class from the classification and its confidence map, then reclassify it into four classes." },
      { title: "Validate", detail: "Check the map against 345 test points in an error matrix; count residents per class with zonal statistics." },
      { title: "Publish", detail: "Present results in an OpenLayers WebGIS." }
    ],
    outputs: [
      "Classification, confidence, and susceptibility rasters, including a four-class map.",
      "Population exposure analysis and interactive WebGIS.",
      "Validation: overall accuracy 0.69 on 345 test points. The map flagged 118 of the 195 landslide points.",
      "Exposure: the highest class covers the largest area, 31.7 of 56 km², and has the fewest residents per unit area.",
      "Limits: the 0–100 score is uncalibrated classifier confidence. It ranks terrain within the study area and is not a probability that a landslide will occur."
    ],
    technologies: ["QGIS", "Dzetsaka", "Random Forest", "Python", "Remote sensing", "OpenLayers", "WebGIS"],
    evidenceIntro: "Original raster content · Source colors, values, and study boundaries preserved.",
    evidence: [
      { visual: "dtm", src: "/assets/projects/evidence/landslide-dtm.png", alt: "Digital terrain model used by the landslide project", title: "Terrain", caption: "DTM · Basis for terrain derivatives." },
      { visual: "ndvi", src: "/assets/projects/evidence/landslide-ndvi.webp", alt: "NDVI input map from the landslide project", title: "Vegetation", caption: "NDVI · Source-data extent and study boundary." },
      { visual: "slope", src: "/assets/projects/evidence/landslide-slope.webp", alt: "Slope raster derived for the landslide study area", title: "Slope", caption: "Terrain-derived slope classes." },
      {
        visual: "confidence",
        src: "/assets/projects/evidence/landslide-confidence.webp",
        alt: "Random Forest classification confidence map from the landslide project",
        title: "Confidence",
        caption: "QGIS/Dzetsaka classification confidence, 51–100."
      },
      {
        visual: "reclassified",
        src: "/assets/projects/evidence/landslide-reclassified.webp",
        alt: "Reclassified landslide susceptibility raster",
        title: "Susceptibility classes",
        caption: "Four classes for exposure analysis."
      },
      {
        visual: "susceptibility",
        src: "/assets/projects/evidence/landslide-susceptibility.png",
        alt: "Final landslide susceptibility map produced by the project",
        title: "Susceptibility surface",
        caption: "Continuous 0–100 score for the landslide class, uncalibrated.",
        featured: true
      }
    ],
    links: [
      { label: "Open WebGIS", href: "https://amirdonyadide.github.io/GIS-Course-Polimi-2024/", kind: "demo" },
      { label: "Source code", href: "https://github.com/AmirDonyadide/GIS-Course-Polimi-2024", kind: "repository" }
    ],
    nextSlug: "nl2map",
    nextTitle: "NL2MAP"
  }
};

// "Remote sensing" names a discipline, not a product, so it is the one stack entry that is translated.
const landslideTechnologies = (remoteSensing: string) =>
  english.landslide.technologies.map((technology) => technology === "Remote sensing" ? remoteSensing : technology);

const german: Record<ProjectSlug, ProjectCaseStudyCopy> = {
  nl2map: {
    ...english.nl2map,
    title: "Kartenoperationen aus natürlicher Sprache",
    context: "Masterarbeit · Universität Bonn + Politecnico di Milano",
    summary: "Meine Masterarbeit leitet Generalisierungsoperationen aus kurzen geschriebenen Prompts ab. Eine Webstudie sammelte die Prompts; eine Python-Pipeline sagt den Operator und seine Parameter vorher und wendet die Operation anschließend auf die Geometrie an.",
    problem: [
      "Menschen beschreiben Kartenänderungen in Alltagssprache; Kartografiesoftware benötigt eindeutige Operationen wie Entfernen, Zusammenführen oder Vereinfachen.",
      "Um diese Lücke zu schließen, sind zwei Schritte nötig: erkennen, welche Operation ein Prompt verlangt, und sie dann auf die Geometrie anwenden. Die Pipeline erledigt beides nacheinander: Ein Klassifikator sagt die Operation vorher, ein Geometrieschritt führt sie aus."
    ],
    contribution: [
      "Autor der Masterarbeit. Ich habe die Oberfläche der Webstudie (HTML, CSS, JavaScript; Antworten über Google Apps Script gespeichert) und die Python-Pipeline entwickelt: Datenaufbereitung, Modelltraining, Evaluation und Anwendung der vorhergesagten Operation auf die Geometrie.",
      "Betreut von Jan-Henrik Haunert und Daniele Oxoli (Universität Bonn, Politecnico di Milano)."
    ],
    data: [
      { label: "Karten", detail: "824 Paare aus originalen und generalisierten Gebäudegrundrissen, als GeoJSON und PNG." },
      { label: "Sprache", detail: "Antworten der Teilnehmenden auf eine Frage je Paar: Welcher Prompt würde die generalisierte Karte erzeugen?" }
    ],
    method: [
      { title: "Erfassen", detail: "Originalkarte und generalisierte Karte nebeneinander zeigen und nach dem Prompt fragen, der die Änderung erzeugen würde." },
      { title: "Repräsentieren", detail: "Text-Embedding jedes Prompts mit geometrischen Merkmalen kombinieren." },
      { title: "Klassifizieren", detail: "Generalisierungsoperator und Parameter mit scikit-learn-Modellen vorhersagen." },
      { title: "Anwenden", detail: "Vorhergesagte Operation auf die Geometrie anwenden und so eine generalisierte Karte erzeugen." },
      { title: "Evaluieren", detail: "Trainierte Modelle testen; die Ergebnisse stehen in der Masterarbeit." }
    ],
    outputs: [
      "Oberfläche der Webstudie mit 824 Gebäudekartenpaaren (öffentliches Repository).",
      "Python-Pipeline, die den Operator und seine Parameter aus einem Prompt vorhersagt und die Operation anschließend auf die Geometrie anwendet.",
      "Grenzen: Die Studienseite öffnet das Teilnahmeformular, für das ein Zugangsschlüssel nötig war. Der Modellcode liegt in einem privaten Repository; die Ergebnisse stehen in der Masterarbeit."
    ],
    evidenceIntro: "Paar 1069 aus dem Studiendatensatz, neu gezeichnet aus dem Quell-GeoJSON mit gleichem Ausschnitt und Maßstab. Es ist ein Stimulus, der den Teilnehmenden gezeigt wurde, kein Ergebnis der trainierten Pipeline.",
    evidence: english.nl2map.evidence.map((item, index) => ({
      ...item,
      ...[
        { title: "Originalkarte", caption: "Ursprüngliche Gebäudegrundrisse, 441 Polygone.", alt: "Originalkarte · Studienpaar 1069" },
        { title: "Generalisierte Karte", caption: "Daneben gezeigte generalisierte Version, 441 Polygone.", alt: "Generalisierte Karte · Studienpaar 1069" }
      ][index],
    })),
    links: english.nl2map.links.map((link, index) => ({ ...link, label: ["Studie öffnen", "Quellcode der Studie"][index] })),
  },
  se4g: {
    ...english.se4g,
    title: "Gefährdungs-Dashboard für Olympia-Standorte",
    context: "Geoinformatik-Kursprojekt",
    summary: "Dashboard mit Hochwasserrisiko-Indikatoren von ISPRA IdroGEO für italienische Gemeinden, mit Schwerpunkt auf den Austragungsorten der Olympischen Winterspiele Milano Cortina 2026. Dash-Frontend, Flask-API, PostGIS-Datenbank.",
    problem: [
      "Gäste, Einwohner und Planende bei den Olympischen Winterspielen 2026 brauchen Hochwasserinformationen für die Gastgebergemeinden. Die Anforderungen unseres Teams: Stadt wählen, ihre Indikatoren auf der Karte und in Diagrammen ablesen und die Tabellen herunterladen."
    ],
    contribution: [
      "Entwickler in einem vierköpfigen Kursteam. Meine Commits bis zum Release im Juni 2024 umfassen die Dash-Oberfläche (Auswahl von Stadt, Parameter und Diagramm, Folium-Karte, CSV-Export), die Flask-API und das PostGIS-Setup-Skript.",
      "Die Meldefunktion für Nutzende haben andere Teammitglieder in späteren Commits ergänzt. Anforderungs- und Designdokument sind Teamarbeit."
    ],
    data: [
      { label: "Gemeinden", detail: "Italienische Gemeindegrenzen und 15 Hochwasserrisiko-Indikatoren aus der ISPRA-IdroGEO-API: Fläche, Bevölkerung, Familien, Gebäude und Betriebsstätten bei niedrigem, mittlerem und hohem Risiko." },
      { label: "Wettbewerbe", detail: "20 Datensätze zu Sportarten und Austragungsorten in neun Gastgebergemeinden." },
      { label: "Meldungen", detail: "Registrierte Nutzende und ihre verorteten Meldungen." }
    ],
    method: [
      { title: "Speichern", detail: "Räumliche und tabellarische Datensätze in PostgreSQL/PostGIS laden." },
      { title: "Bereitstellen", detail: "Städte, Indikatoren, Wettbewerbe, Nutzende und Meldungen über Flask ausgeben." },
      { title: "Verbinden", detail: "Folium-Karten und Plotly-Diagramme per Dash-Callback nach Stadt und Parameter aktualisieren." },
      { title: "Exportieren", detail: "Ausgewählte Indikator- und Wettbewerbstabellen als CSV herunterladen." }
    ],
    outputs: [
      "Verknüpfte Karten, Tabellen, Kreis- und Balkendiagramme mit Stadt- und Parameterauswahl.",
      "CSV-Downloads ausgewählter Datensätze.",
      "Grenzen: Kursprototyp, der auf einem lokalen Rechner läuft; deshalb zeigt diese Seite eine statische Rekonstruktion. Die veröffentlichten Daten decken das Hochwasserrisiko ab; die in den Anforderungen genannten Hangrutschungsindikatoren wurden nicht ergänzt."
    ],
    evidenceIntro: "Statische Rekonstruktion einer dokumentierten Ansicht: Bormio, Parameter Gebäude. Zahlen und Satellitenausschnitt stammen aus dem Original-Screenshot.",
    nextTitle: "Hangrutschungskartierung",
    evidence: english.se4g.evidence.map((item, index) => ({
      ...item,
      ...[
        { title: "Bormio-Dashboard", caption: "Rekonstruierte Ansicht. Das Originalbild ist ein Screenshot der laufenden Anwendung aus dem Designdokument, S. 14.", alt: "Bormio-Dashboard · Bormio · SE4G" }
      ][index],
    })),
    links: english.se4g.links.map((link, index) => ({ ...link, label: ["Quellcode"][index] })),
  },
  landslide: {
    ...english.landslide,
    title: "Suszeptibilität für Hangrutschungen",
    context: "GIS-Kursprojekt im Masterstudium · Provinz Bergamo, Italien",
    summary: "Wir haben die Hangrutschungssuszeptibilität für ein 56 km² großes Gebiet in der Provinz Bergamo mit einem Random-Forest-Klassifikator kartiert, die Einwohner je Suszeptibilitätsklasse gezählt und die Ebenen in einem WebGIS veröffentlicht.",
    problem: [
      "Aus zehn Ebenen zu Gelände, Landnutzung, Vegetation und Distanzen ermitteln, wo das Gelände rutschungsanfällig ist, und die Einwohner je Suszeptibilitätsklasse zählen.",
      "Das Projekt behandelt Suszeptibilität (wo Hänge rutschungsanfällig sind) und Exposition (wer dort lebt). Gefährdung (wie oft) und Risiko (erwarteter Schaden) liegen außerhalb des Projekts."
    ],
    contribution: [
      "Dreiköpfiges Team mit Firoozeh Rahimian und Hadi Kheiri; die GIS-Analyse war Teamarbeit. Ich habe die Projektseite und ihr OpenLayers-WebGIS ins Repository eingecheckt und veröffentlicht."
    ],
    data: [
      { label: "Gelände", detail: "DGM · Hangneigung · Hangausrichtung · Plan- und Profilkrümmung" },
      { label: "Umwelt", detail: "DUSAF-Landnutzung · NDVI · Fluss-, Straßen- und Verwerfungspuffer" },
      { label: "Labels", detail: "Hangrutschungsinventar und Nicht-Rutschungszonen für Training und Test." },
      { label: "Exposition", detail: "Bevölkerungsraster, an Suszeptibilitätsklassen ausgerichtet." }
    ],
    method: [
      { title: "Ausrichten", detail: "Quelldaten reprojizieren, zuschneiden und rasterisieren; Geländevariablen ableiten und virtuelles Raster erstellen." },
      { title: "Trainieren", detail: "Trainings-/Testpunkte vorbereiten; mit Random Forest in QGIS/Dzetsaka klassifizieren." },
      { title: "Kartieren", detail: "Aus der Klassifikation und ihrer Konfidenzkarte einen 0–100-Wert für die Klasse „Rutschung“ ableiten und in vier Suszeptibilitätsklassen einteilen." },
      { title: "Validieren", detail: "Karte mit 345 Testpunkten in einer Fehlermatrix prüfen; Einwohner je Klasse mit zonaler Statistik zählen." },
      { title: "Publizieren", detail: "Ergebnisse in einem OpenLayers-WebGIS darstellen." }
    ],
    outputs: [
      "Klassifikations-, Konfidenz- und Suszeptibilitätsraster mit Vierklassenkarte.",
      "Analyse der Bevölkerungsexposition und interaktives WebGIS.",
      "Validierung: Gesamtgenauigkeit 0,69 bei 345 Testpunkten. Die Karte erkannte 118 der 195 Rutschungspunkte.",
      "Exposition: Die höchste Klasse nimmt mit 31,7 von 56 km² die größte Fläche ein und hat die wenigsten Einwohner je Flächeneinheit.",
      "Grenzen: Der 0–100-Wert ist eine unkalibrierte Klassifikator-Konfidenz. Er bringt das Gelände innerhalb des Untersuchungsgebiets in eine Rangfolge und ist keine Wahrscheinlichkeit, dass eine Rutschung eintritt."
    ],
    evidenceIntro: "Originale Rasterinhalte · Farben, Werte und Grenzen des Untersuchungsgebiets unverändert.",
    technologies: landslideTechnologies("Fernerkundung"),
    evidence: english.landslide.evidence.map((item, index) => ({
      ...item,
      ...[
        { title: "Gelände", caption: "DGM · Grundlage der Geländevariablen.", alt: "Gelände · Bergamo · QGIS" },
        { title: "Vegetation", caption: "NDVI · Quellraster mit Grenze des Untersuchungsgebiets.", alt: "Vegetation · Bergamo · QGIS" },
        { title: "Hangneigung", caption: "Aus Geländedaten abgeleitete Neigungsklassen.", alt: "Hangneigung · Bergamo · QGIS" },
        { title: "Konfidenz", caption: "QGIS/Dzetsaka-Klassifikationskonfidenz, 51–100.", alt: "Konfidenz · Bergamo · QGIS" },
        { title: "Suszeptibilitätsklassen", caption: "Vier Klassen für die Expositionsanalyse.", alt: "Suszeptibilitätsklassen · Bergamo · QGIS" },
        { title: "Suszeptibilitätsraster", caption: "Kontinuierlicher 0–100-Wert für die Klasse „Rutschung“, unkalibriert.", alt: "Suszeptibilitätsraster · Bergamo · QGIS" }
      ][index],
    })),
    links: english.landslide.links.map((link, index) => ({ ...link, label: ["WebGIS öffnen", "Quellcode"][index] })),
  },
};

const italian: Record<ProjectSlug, ProjectCaseStudyCopy> = {
  nl2map: {
    ...english.nl2map,
    title: "Operazioni cartografiche dal linguaggio naturale",
    context: "Tesi magistrale · Università di Bonn + Politecnico di Milano",
    summary: "La mia tesi magistrale inferisce operazioni di generalizzazione cartografica da brevi prompt scritti. Uno studio online ha raccolto i prompt; una pipeline Python predice l’operatore e i suoi parametri, poi applica l’operazione alla geometria.",
    problem: [
      "Le persone descrivono le modifiche a una mappa con parole comuni; il software cartografico richiede operazioni esplicite come rimozione, fusione o semplificazione.",
      "Per colmare questo divario servono due passaggi: riconoscere quale operazione chiede un prompt, poi applicarla alla geometria. La pipeline li esegue in sequenza: un classificatore predice l’operazione, un passaggio geometrico la applica."
    ],
    contribution: [
      "Autore della tesi. Ho sviluppato l’interfaccia dello studio online (HTML, CSS, JavaScript; risposte salvate tramite Google Apps Script) e la pipeline Python: preparazione dei dati, addestramento dei modelli, valutazione e applicazione dell’operazione predetta alla geometria.",
      "Supervisione di Jan-Henrik Haunert e Daniele Oxoli (Università di Bonn, Politecnico di Milano)."
    ],
    data: [
      { label: "Mappe", detail: "824 coppie di impronte degli edifici, originali e generalizzate, in GeoJSON e PNG." },
      { label: "Linguaggio", detail: "Risposte dei partecipanti a una domanda per coppia: quale prompt produrrebbe la mappa generalizzata?" }
    ],
    method: [
      { title: "Raccogliere", detail: "Mostrare affiancate la mappa originale e quella generalizzata e chiedere il prompt che produrrebbe la modifica." },
      { title: "Rappresentare", detail: "Combinare l’embedding testuale di ogni prompt con feature geometriche." },
      { title: "Classificare", detail: "Predire l’operatore di generalizzazione e i suoi parametri con modelli scikit-learn." },
      { title: "Applicare", detail: "Eseguire l’operazione predetta sulla geometria per ottenere una mappa generalizzata." },
      { title: "Valutare", detail: "Testare i modelli addestrati; i risultati sono riportati nella tesi." }
    ],
    outputs: [
      "Interfaccia dello studio online con 824 coppie di mappe di edifici (repository pubblico).",
      "Pipeline Python che predice l’operatore e i suoi parametri da un prompt, poi applica l’operazione alla geometria.",
      "Limiti: la pagina dello studio apre il modulo di partecipazione, che richiedeva una chiave di accesso. Il codice del modello è in un repository privato; i risultati sono riportati nella tesi."
    ],
    evidenceIntro: "Coppia 1069 dell’insieme di studio, ridisegnata dal GeoJSON sorgente con estensione e scala comuni. È uno stimolo mostrato ai partecipanti, non un output della pipeline addestrata.",
    evidence: english.nl2map.evidence.map((item, index) => ({
      ...item,
      ...[
        { title: "Mappa originale", caption: "Impronte originali degli edifici, 441 poligoni.", alt: "Mappa originale · Coppia di studio 1069" },
        { title: "Mappa generalizzata", caption: "Versione generalizzata mostrata accanto, 441 poligoni.", alt: "Mappa generalizzata · Coppia di studio 1069" }
      ][index],
    })),
    links: english.nl2map.links.map((link, index) => ({ ...link, label: ["Apri lo studio", "Codice dello studio"][index] })),
  },
  se4g: {
    ...english.se4g,
    title: "Dashboard di pericolosità per le sedi olimpiche",
    context: "Progetto per un corso di geoinformatica",
    summary: "Dashboard di indicatori di rischio alluvione ISPRA IdroGEO per i comuni italiani, incentrata sulle sedi delle Olimpiadi invernali Milano Cortina 2026. Frontend Dash, API Flask, database PostGIS.",
    problem: [
      "Visitatori, residenti e pianificatori delle Olimpiadi invernali 2026 hanno bisogno di informazioni sulle alluvioni nei comuni ospitanti. I requisiti del nostro team: scegliere una città, leggerne gli indicatori su mappa e grafici e scaricare le tabelle."
    ],
    contribution: [
      "Sviluppatore in un team di quattro persone per un progetto di corso. I miei commit fino al rilascio di giugno 2024 riguardano l’interfaccia Dash (selezione di città, parametro e grafico, mappa Folium, esportazione CSV), l’API Flask e lo script di configurazione PostGIS.",
      "La funzione per le segnalazioni degli utenti è stata aggiunta dagli altri membri del team in commit successivi. I documenti dei requisiti e di design sono un lavoro di gruppo."
    ],
    data: [
      { label: "Comuni", detail: "Confini comunali italiani e 15 indicatori di rischio alluvione dall’API ISPRA IdroGEO: superficie, popolazione, famiglie, edifici e unità locali di imprese a rischio basso, medio e alto." },
      { label: "Eventi", detail: "20 record di sport e sedi in nove comuni ospitanti." },
      { label: "Segnalazioni", detail: "Utenti registrati e le loro segnalazioni georeferenziate." }
    ],
    method: [
      { title: "Memorizzare", detail: "Caricare dati spaziali e tabellari in PostgreSQL/PostGIS." },
      { title: "Esporre", detail: "Servire città, indicatori, eventi, utenti e segnalazioni tramite Flask." },
      { title: "Collegare", detail: "Aggiornare mappe Folium e grafici Plotly per città e parametro con callback Dash." },
      { title: "Esportare", detail: "Scaricare tabelle di indicatori ed eventi selezionati in CSV." }
    ],
    outputs: [
      "Mappe, tabelle e grafici a torta e a barre collegati, con selezione di città e parametro.",
      "Download CSV dei record selezionati.",
      "Limiti: prototipo realizzato per un corso ed eseguito in locale; perciò questa pagina mostra una ricostruzione statica. I dati rilasciati coprono il rischio alluvione; gli indicatori di frana citati nei requisiti non sono stati aggiunti."
    ],
    evidenceIntro: "Ricostruzione statica di una vista documentata: Bormio, parametro Edifici. I conteggi e il ritaglio satellitare provengono dallo screenshot originale.",
    nextTitle: "Suscettibilità alle frane",
    evidence: english.se4g.evidence.map((item, index) => ({
      ...item,
      ...[
        { title: "Dashboard di Bormio", caption: "Vista ricostruita. L’immagine originale è uno screenshot dell’applicazione in esecuzione, dal design document, p. 14.", alt: "Dashboard di Bormio · Bormio · SE4G" }
      ][index],
    })),
    links: english.se4g.links.map((link, index) => ({ ...link, label: ["Codice"][index] })),
  },
  landslide: {
    ...english.landslide,
    title: "Suscettibilità alle frane",
    context: "Progetto del corso magistrale di GIS · Provincia di Bergamo, Italia",
    summary: "Abbiamo mappato la suscettibilità alle frane di un’area di 56 km² in provincia di Bergamo con un classificatore Random Forest, contato i residenti in ogni classe di suscettibilità e pubblicato i layer in un WebGIS.",
    problem: [
      "Individuare dove il territorio è predisposto alle frane a partire da dieci layer su terreno, uso del suolo, vegetazione e prossimità, poi contare i residenti in ogni classe di suscettibilità.",
      "Il progetto riguarda la suscettibilità (dove i versanti sono predisposti a franare) e l’esposizione (chi ci vive). Pericolosità (quanto spesso) e rischio (danno atteso) restano fuori dal progetto."
    ],
    contribution: [
      "Team di tre persone con Firoozeh Rahimian e Hadi Kheiri; l’analisi GIS è stata un lavoro di gruppo. Ho caricato nel repository e pubblicato il sito del progetto e il suo WebGIS OpenLayers."
    ],
    data: [
      { label: "Terreno", detail: "DTM · Pendenza · Esposizione dei versanti · Curvatura planimetrica e di profilo" },
      { label: "Ambiente", detail: "Uso del suolo DUSAF · NDVI · Buffer di fiumi, strade e faglie" },
      { label: "Etichette", detail: "Inventario frane e zone senza frane per addestramento e test." },
      { label: "Esposizione", detail: "Raster di popolazione allineato alle classi di suscettibilità." }
    ],
    method: [
      { title: "Allineare", detail: "Riproiettare, ritagliare e rasterizzare i dati; derivare variabili del terreno e creare un raster virtuale." },
      { title: "Addestrare", detail: "Preparare punti di addestramento e di test; classificare con Random Forest in QGIS/Dzetsaka." },
      { title: "Mappare", detail: "Ricavare dalla classificazione e dalla sua mappa di confidenza un punteggio 0–100 per la classe frana, poi riclassificarlo in quattro classi." },
      { title: "Validare", detail: "Verificare la mappa su 345 punti di test con una matrice degli errori; contare i residenti per classe con statistiche zonali." },
      { title: "Pubblicare", detail: "Presentare i risultati in un WebGIS OpenLayers." }
    ],
    outputs: [
      "Raster di classificazione, confidenza e suscettibilità, con mappa a quattro classi.",
      "Analisi dell’esposizione della popolazione e WebGIS interattivo.",
      "Validazione: accuratezza complessiva 0,69 su 345 punti di test. La mappa ha individuato 118 dei 195 punti di frana.",
      "Esposizione: la classe più alta copre l’area maggiore, 31,7 km² su 56, e ha il minor numero di residenti per unità di superficie.",
      "Limiti: il punteggio 0–100 è una confidenza non calibrata del classificatore. Ordina le zone all’interno dell’area di studio e non è la probabilità che si verifichi una frana."
    ],
    evidenceIntro: "Raster originali · Colori, valori e confini dell’area di studio conservati.",
    technologies: landslideTechnologies("Telerilevamento"),
    evidence: english.landslide.evidence.map((item, index) => ({
      ...item,
      ...[
        { title: "Terreno", caption: "DTM · Base delle variabili del terreno.", alt: "Terreno · Bergamo · QGIS" },
        { title: "Vegetazione", caption: "NDVI · Area dei dati sorgente e confine dell’area di studio.", alt: "Vegetazione · Bergamo · QGIS" },
        { title: "Pendenza", caption: "Classi di pendenza derivate dal DTM.", alt: "Pendenza · Bergamo · QGIS" },
        { title: "Confidenza", caption: "Confidenza della classificazione QGIS/Dzetsaka, 51–100.", alt: "Confidenza · Bergamo · QGIS" },
        { title: "Classi di suscettibilità", caption: "Quattro classi per l’analisi dell’esposizione.", alt: "Classi di suscettibilità · Bergamo · QGIS" },
        { title: "Superficie di suscettibilità", caption: "Punteggio continuo 0–100 per la classe frana, non calibrato.", alt: "Superficie di suscettibilità · Bergamo · QGIS" }
      ][index],
    })),
    links: english.landslide.links.map((link, index) => ({ ...link, label: ["Apri il WebGIS", "Codice"][index] })),
  },
};

export const caseStudyUiCopy: Record<Locale, CaseStudyUiCopy> = {
  en: {
    navigationLabel: "Case study navigation",
    homeLabel: "Amirhossein Donyadidegan — home",
    allWork: "All work",
    contact: "Contact",
    quickCv: "Quick CV",
    languageLabel: "Language",
    problem: "Challenge",
    contribution: "My role",
    data: "Inputs",
    method: "Approach",
    results: "Results & limits",
    technology: "Stack",
    visualEvidence: "Maps & interface",
    openImage: "Original image",
    projectLinks: "Sources",
    nextProject: "Next project",
    backToWork: "All work"
  },
  de: {
    navigationLabel: "Navigation der Fallstudie",
    homeLabel: "Amirhossein Donyadidegan – Startseite",
    allWork: "Alle Projekte",
    contact: "Kontakt",
    quickCv: "Kurzprofil",
    languageLabel: "Sprache",
    problem: "Aufgabe",
    contribution: "Meine Rolle",
    data: "Daten",
    method: "Ansatz",
    results: "Ergebnisse & Grenzen",
    technology: "Stack",
    visualEvidence: "Karten & Oberfläche",
    openImage: "Originalbild",
    projectLinks: "Quellen",
    nextProject: "Nächstes Projekt",
    backToWork: "Alle Projekte"
  },
  it: {
    navigationLabel: "Navigazione del caso studio",
    homeLabel: "Amirhossein Donyadidegan — home",
    allWork: "Tutti i progetti",
    contact: "Contatti",
    quickCv: "CV in breve",
    languageLabel: "Lingua",
    problem: "Problema",
    contribution: "Il mio ruolo",
    data: "Input",
    method: "Metodo",
    results: "Risultati e limiti",
    technology: "Stack",
    visualEvidence: "Mappe e interfaccia",
    openImage: "Immagine originale",
    projectLinks: "Fonti",
    nextProject: "Prossimo progetto",
    backToWork: "Tutti i progetti"
  }
};

export const projectCaseStudies: CaseStudiesByLocale = { en: english, de: german, it: italian };
