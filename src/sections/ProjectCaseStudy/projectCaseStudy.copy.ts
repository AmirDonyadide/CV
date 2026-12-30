import type { Locale } from "../Hero/hero.types";
import type { ProjectSlug } from "../SelectedWork/selectedWork.types";
import type { CaseStudiesByLocale, CaseStudyUiCopy, ProjectCaseStudyCopy } from "./projectCaseStudy.types";

const english: Record<ProjectSlug, ProjectCaseStudyCopy> = {
  nl2map: {
    slug: "nl2map",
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
    finding: {
      statement: "What the web study asked about each of 824 map pairs:",
      question: "Which prompt would you have used to generate the generalized map based on the input?",
      note: "The answers are the prompts the pipeline works with. A pair is an original building map and a generalized version of it."
    },
    outputs: [
      "Python pipeline that predicts the operator and its parameters from a prompt, then applies the operation to the geometry.",
      "Web study interface serving 824 building-map pairs (public repository).",
      "Limits: the study page opens the participant form, which needed an access key. The model code is in a private repository, and its results are reported in the thesis."
    ],
    technologies: ["Python", "Scikit-learn", "GeoPandas", "Shapely", "JavaScript", "GeoJSON"],
    examplesIntro: "First, one invented group of buildings before and after three kinds of change; the divider can be dragged to compare the two. Then two more examples of the kind of change the thesis is about: a written prompt, an operation, and geometry that changes. Like the example at the top of this page, each starts from its own small drawing.",
    links: [
      { label: "Open study", href: "https://amirdonyadide.github.io/Thesis_UserStudy/" },
      { label: "Study source code", href: "https://github.com/AmirDonyadide/Thesis_UserStudy" }
    ],
    nextSlug: "se4g",
    nextTitle: "SE4G"
  },
  se4g: {
    slug: "se4g",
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
    finding: {
      statement: "Buildings in Bormio, by level of flood risk",
      counts: [{ label: "Low", value: 778 }, { label: "Medium", value: 36 }, { label: "High", value: 36 }],
      note: "The buildings indicator in the documented view (design document, p. 14). The three scenarios can overlap, so the counts are not parts of one total."
    },
    outputs: [
      "Linked maps, tables, and pie/bar charts with city and parameter selection.",
      "CSV downloads of selected records.",
      "Limits: a course prototype that runs on a local machine, so there is no public demo, and the drawings on this page are illustrative. The released data covers flood risk; the landslide indicators named in the requirements were not added."
    ],
    technologies: ["Python", "Dash", "Flask", "Plotly", "Folium", "GeoPandas", "PostgreSQL", "PostGIS"],
    examplesIntro: "The invented valley from the top of this page, seen two more ways. The dashboard itself runs on a local machine, so these drawings explain how its map, its layers, and its indicators relate.",
    links: [
      { label: "Source code", href: "https://github.com/AmirDonyadide/SE4G" }
    ],
    nextSlug: "landslide",
    nextTitle: "Landslide mapping"
  },
  landslide: {
    slug: "landslide",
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
    finding: {
      statement: "The map flagged 118 of the 195 landslide test points",
      split: [{ label: "flagged", value: 118 }, { label: "missed", value: 77 }],
      note: "On all 345 test points, landslide and no-landslide together, the overall accuracy is 0.69."
    },
    outputs: [
      "Classification, confidence, and susceptibility rasters, including a four-class map.",
      "Population exposure analysis and interactive WebGIS.",
      "Exposure: the highest class covers the largest area, 31.7 of 56 km², and has the fewest residents per unit area.",
      "Limits: the 0–100 score is uncalibrated classifier confidence. It ranks terrain within the study area and is not a probability that a landslide will occur."
    ],
    technologies: ["QGIS", "Dzetsaka", "Random Forest", "Python", "Remote sensing", "OpenLayers", "WebGIS"],
    examplesIntro: "The synthetic terrain from the top of this page, in two more views: the inputs brought into register, and what the result is used for. The measured results are listed above.",
    links: [
      { label: "Open WebGIS", href: "https://amirdonyadide.github.io/GIS-Course-Polimi-2024/" },
      { label: "Source code", href: "https://github.com/AmirDonyadide/GIS-Course-Polimi-2024" }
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
    finding: {
      ...english.nl2map.finding,
      statement: "Was die Webstudie zu jedem von 824 Kartenpaaren fragte:",
      note: "Die Antworten sind die Prompts, mit denen die Pipeline arbeitet; die Studie war auf Englisch. Ein Paar besteht aus einer originalen Gebäudekarte und ihrer generalisierten Fassung."
    },
    outputs: [
      "Python-Pipeline, die den Operator und seine Parameter aus einem Prompt vorhersagt und die Operation anschließend auf die Geometrie anwendet.",
      "Oberfläche der Webstudie mit 824 Gebäudekartenpaaren (öffentliches Repository).",
      "Grenzen: Die Studienseite öffnet das Teilnahmeformular, für das ein Zugangsschlüssel nötig war. Der Modellcode liegt in einem privaten Repository; die Ergebnisse stehen in der Masterarbeit."
    ],
    examplesIntro: "Zuerst eine erfundene Häusergruppe vor und nach drei Arten von Änderung; die Trennlinie lässt sich verschieben, um beide Fassungen zu vergleichen. Danach zwei weitere Beispiele für die Art von Änderung, um die es in der Masterarbeit geht: ein geschriebener Prompt, eine Operation und Geometrie, die sich ändert. Wie das Beispiel oben auf dieser Seite beginnt jedes mit seiner eigenen kleinen Zeichnung.",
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
    finding: {
      statement: "Gebäude in Bormio nach Höhe des Hochwasserrisikos",
      counts: [{ label: "Niedrig", value: 778 }, { label: "Mittel", value: 36 }, { label: "Hoch", value: 36 }],
      note: "Der Gebäude-Indikator in der dokumentierten Ansicht (Designdokument, S. 14). Die drei Szenarien können sich überschneiden; die Zahlen sind deshalb keine Teile einer Gesamtsumme."
    },
    outputs: [
      "Verknüpfte Karten, Tabellen, Kreis- und Balkendiagramme mit Stadt- und Parameterauswahl.",
      "CSV-Downloads ausgewählter Datensätze.",
      "Grenzen: Kursprototyp, der auf einem lokalen Rechner läuft; es gibt deshalb keine öffentliche Demo, und die Zeichnungen auf dieser Seite sind illustrativ. Die veröffentlichten Daten decken das Hochwasserrisiko ab; die in den Anforderungen genannten Hangrutschungsindikatoren wurden nicht ergänzt."
    ],
    examplesIntro: "Das erfundene Tal vom Anfang dieser Seite in zwei weiteren Ansichten. Das Dashboard selbst läuft auf einem lokalen Rechner; die Zeichnungen erklären deshalb, wie Karte, Ebenen und Indikatoren zusammenhängen.",
    nextTitle: "Hangrutschungskartierung",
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
    finding: {
      statement: "Die Karte erkannte 118 der 195 Rutschungs-Testpunkte",
      split: [{ label: "erkannt", value: 118 }, { label: "nicht erkannt", value: 77 }],
      note: "Über alle 345 Testpunkte, mit und ohne Rutschung, liegt die Gesamtgenauigkeit bei 0,69."
    },
    outputs: [
      "Klassifikations-, Konfidenz- und Suszeptibilitätsraster mit Vierklassenkarte.",
      "Analyse der Bevölkerungsexposition und interaktives WebGIS.",
      "Exposition: Die höchste Klasse nimmt mit 31,7 von 56 km² die größte Fläche ein und hat die wenigsten Einwohner je Flächeneinheit.",
      "Grenzen: Der 0–100-Wert ist eine unkalibrierte Klassifikator-Konfidenz. Er bringt das Gelände innerhalb des Untersuchungsgebiets in eine Rangfolge und ist keine Wahrscheinlichkeit, dass eine Rutschung eintritt."
    ],
    examplesIntro: "Das synthetische Gelände vom Anfang dieser Seite in zwei weiteren Ansichten: die passgenau übereinandergelegten Eingangsebenen und wofür das Ergebnis genutzt wird. Die gemessenen Ergebnisse stehen in der Liste oben.",
    technologies: landslideTechnologies("Fernerkundung"),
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
    finding: {
      ...english.nl2map.finding,
      statement: "Che cosa chiedeva lo studio online per ognuna delle 824 coppie di mappe:",
      note: "Le risposte sono i prompt su cui lavora la pipeline; lo studio era in inglese. Una coppia è formata da una mappa di edifici originale e dalla sua versione generalizzata."
    },
    outputs: [
      "Pipeline Python che predice l’operatore e i suoi parametri da un prompt, poi applica l’operazione alla geometria.",
      "Interfaccia dello studio online con 824 coppie di mappe di edifici (repository pubblico).",
      "Limiti: la pagina dello studio apre il modulo di partecipazione, che richiedeva una chiave di accesso. Il codice del modello è in un repository privato; i risultati sono riportati nella tesi."
    ],
    examplesIntro: "Per cominciare, un gruppo di edifici inventato, prima e dopo tre tipi di modifica; il divisore si può trascinare per confrontare le due versioni. Poi altri due esempi del tipo di modifica di cui si occupa la tesi: un prompt scritto, un’operazione e una geometria che cambia. Come l’esempio in cima alla pagina, ognuno parte dal proprio piccolo disegno.",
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
    finding: {
      statement: "Edifici a Bormio, per livello di rischio alluvione",
      counts: [{ label: "Basso", value: 778 }, { label: "Medio", value: 36 }, { label: "Alto", value: 36 }],
      note: "L’indicatore degli edifici nella vista documentata (documento di design, p. 14). I tre scenari possono sovrapporsi, quindi i conteggi non sono parti di un unico totale."
    },
    outputs: [
      "Mappe, tabelle e grafici a torta e a barre collegati, con selezione di città e parametro.",
      "Download CSV dei record selezionati.",
      "Limiti: prototipo realizzato per un corso ed eseguito in locale; non esiste quindi una demo pubblica e i disegni di questa pagina sono illustrativi. I dati rilasciati coprono il rischio alluvione; gli indicatori di frana citati nei requisiti non sono stati aggiunti."
    ],
    examplesIntro: "La valle inventata vista in cima alla pagina, in altri due modi. La dashboard vera e propria viene eseguita in locale; questi disegni spiegano quindi come si collegano la mappa, i layer e gli indicatori.",
    nextTitle: "Suscettibilità alle frane",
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
    finding: {
      statement: "La mappa ha individuato 118 dei 195 punti di test con frana",
      split: [{ label: "individuati", value: 118 }, { label: "non individuati", value: 77 }],
      note: "Su tutti i 345 punti di test, con e senza frana, l’accuratezza complessiva è 0,69."
    },
    outputs: [
      "Raster di classificazione, confidenza e suscettibilità, con mappa a quattro classi.",
      "Analisi dell’esposizione della popolazione e WebGIS interattivo.",
      "Esposizione: la classe più alta copre l’area maggiore, 31,7 km² su 56, e ha il minor numero di residenti per unità di superficie.",
      "Limiti: il punteggio 0–100 è una confidenza non calibrata del classificatore. Ordina le zone all’interno dell’area di studio e non è la probabilità che si verifichi una frana."
    ],
    examplesIntro: "Il terreno sintetico visto in cima alla pagina, in altre due viste: i layer di input sovrapposti a registro e l’uso che si fa del risultato. I risultati misurati sono nell’elenco qui sopra.",
    technologies: landslideTechnologies("Telerilevamento"),
    links: english.landslide.links.map((link, index) => ({ ...link, label: ["Apri il WebGIS", "Codice"][index] })),
  },
};

export const caseStudyUiCopy: Record<Locale, CaseStudyUiCopy> = {
  en: {
    navigationLabel: "Case study navigation",
    homeLabel: "Amir Donyadide — home",
    allWork: "All work",
    contact: "Contact",
    quickCv: "Quick CV",
    languageLabel: "Language",
    problem: "Problem",
    contribution: "My role",
    data: "Data",
    method: "Method",
    results: "Results & limits",
    technology: "Stack",
    projectLinks: "Sources",
    nextProject: "Next project",
    backToWork: "All work"
  },
  de: {
    navigationLabel: "Navigation der Fallstudie",
    homeLabel: "Amir Donyadide – Startseite",
    allWork: "Alle Projekte",
    contact: "Kontakt",
    quickCv: "Kurzprofil",
    languageLabel: "Sprache",
    problem: "Aufgabe",
    contribution: "Meine Rolle",
    data: "Daten",
    method: "Methode",
    results: "Ergebnisse & Grenzen",
    technology: "Stack",
    projectLinks: "Quellen",
    nextProject: "Nächstes Projekt",
    backToWork: "Alle Projekte"
  },
  it: {
    navigationLabel: "Navigazione del caso studio",
    homeLabel: "Amir Donyadide — home",
    allWork: "Tutti i progetti",
    contact: "Contatti",
    quickCv: "CV in breve",
    languageLabel: "Lingua",
    problem: "Problema",
    contribution: "Il mio ruolo",
    data: "Dati",
    method: "Metodo",
    results: "Risultati e limiti",
    technology: "Stack",
    projectLinks: "Fonti",
    nextProject: "Prossimo progetto",
    backToWork: "Tutti i progetti"
  }
};

export const projectCaseStudies: CaseStudiesByLocale = { en: english, de: german, it: italian };
