import type { Locale } from "../Hero/hero.types";

export interface WhatIBuildCopy {
  heading: string;
  /** The question the three steps answer. */
  question: string;
  supporting: string;
  /** The three kinds of work, each as a step of one project. */
  stages: readonly [WhatIBuildStage, WhatIBuildStage, WhatIBuildStage];
  map: ValleyCopy;
}

export interface WhatIBuildStage {
  name: string;
  detail: string;
  /** What to do with the drawing beside it. The plain page has no drawing and leaves this out. */
  invitation?: string;
}

/** Texts around the drawing. `{column}`, `{row}`, `{slope}` and `{class}` are filled in for the selected cell. */
export interface ValleyCopy {
  /** What the drawing shows, for a reader who cannot see it. */
  description: string;
  illustrative: string;
  /** What is invented. */
  note: string;
  /** Names the layers of the first step. */
  relief: string;
  /** What the scale bar measures: one cell, or `{n}` of them. */
  scaleOne: string;
  scaleMany: string;
  susceptibility: string;
  lower: string;
  higher: string;
  /** Name of the marked cell until it has a class. */
  cell: string;
  className: string;
  /** Second line of that label: where the cell lies, and the input its class depends on most. */
  input: string;
  hint: string;
  keyboardHint: string;
  /** Names of the two controls that move the marked cell. */
  westToEast: string;
  northToSouth: string;
  position: string;
}

export const whatIBuildCopy: Record<Locale, WhatIBuildCopy> = {
  en: {
    heading: "What I Build",
    question: "How does a hillside become a web map?",
    supporting: "I work with spatial data, its analysis and the maps that make it usable. Our landslide project, the work of a team of three, is told here through a single cell of ground.",
    stages: [
      { name: "Spatial data", detail: "Our team aligned ten layers, from slope to land use, so that each cell describes the same patch of ground in all of them.", invitation: "Follow the marked one." },
      { name: "Analysis", detail: "We trained a Random Forest (many decision trees that vote) on places with and without landslides. Its score was grouped into four susceptibility classes." },
      { name: "WebGIS", detail: "I published the team’s result as an OpenLayers WebGIS.", invitation: "On this map you can select any cell and read its class." },
    ],
    map: {
      description: "Map of an invented hillside, seen from straight above. First a close view of a few cells: contour lines and the sample grid come to lie on each other around one marked cell on a steep slope. Then four susceptibility classes spread from that cell, the higher ones on the steep slopes. Last the view draws back to the whole map, with a river and a road, and the marked cell stays in view.",
      illustrative: "Illustrative example",
      note: "Hillside and classes are invented. They show neither the study area nor the project’s result.",
      relief: "Contour lines, sample grid",
      scaleOne: "1 cell",
      scaleMany: "{n} cells",
      susceptibility: "Susceptibility",
      lower: "lower",
      higher: "higher",
      cell: "One cell",
      className: "Class {class} of 4",
      input: "Column {column}, row {row}, slope {slope}°",
      hint: "Click, tap or use the arrow keys to select a cell.",
      keyboardHint: "The arrow keys move the cell. Esc returns to the page.",
      westToEast: "Selected cell, west to east",
      northToSouth: "Selected cell, north to south",
      position: "Column {column}, row {row}: slope {slope}°, illustrative class {class} of 4",
    },
  },
  de: {
    heading: "Was ich entwickle",
    question: "Wie wird aus einem Hang eine Webkarte?",
    supporting: "Ich arbeite mit Geodaten, ihrer Analyse und den Karten, die sie nutzbar machen. Unser Hangrutschungsprojekt, die Arbeit eines dreiköpfigen Teams, wird hier an einer einzigen Zelle im Gelände erzählt.",
    stages: [
      { name: "Geodaten", detail: "Unser Team hat zehn Ebenen, von der Hangneigung bis zur Landnutzung, so ausgerichtet, dass jede Zelle in allen dasselbe Stück Gelände beschreibt.", invitation: "Folgen Sie der Markierung." },
      { name: "Analyse", detail: "Wir haben einen Random Forest (viele Entscheidungsbäume, die abstimmen) an Stellen mit und ohne Hangrutschungen trainiert. Sein Wert wurde in vier Suszeptibilitätsklassen eingeteilt." },
      { name: "WebGIS", detail: "Das Ergebnis des Teams habe ich als OpenLayers-WebGIS veröffentlicht.", invitation: "Auf dieser Karte können Sie jede Zelle auswählen und ihre Klasse ablesen." },
    ],
    map: {
      description: "Karte eines erfundenen Hangs, senkrecht von oben gesehen. Zuerst eine Nahansicht weniger Zellen: Höhenlinien und Zellraster legen sich um eine markierte Zelle an einem steilen Hang passgenau übereinander. Dann breiten sich von dieser Zelle aus vier Suszeptibilitätsklassen aus, die höheren an den steilen Hängen. Zuletzt weitet sich der Ausschnitt zur ganzen Karte mit Fluss und Straße, und die markierte Zelle bleibt im Bild.",
      illustrative: "Illustratives Beispiel",
      note: "Hang und Klassen sind erfunden. Sie zeigen weder das Untersuchungsgebiet noch das Ergebnis des Projekts.",
      relief: "Höhenlinien, Zellraster",
      scaleOne: "1 Zelle",
      scaleMany: "{n} Zellen",
      susceptibility: "Suszeptibilität",
      lower: "niedriger",
      higher: "höher",
      cell: "Eine Zelle",
      className: "Klasse {class} von 4",
      input: "Spalte {column}, Zeile {row}, Neigung {slope}°",
      hint: "Zelle anklicken, antippen oder mit den Pfeiltasten auswählen.",
      keyboardHint: "Die Pfeiltasten bewegen die Zelle. Esc führt zurück zur Seite.",
      westToEast: "Ausgewählte Zelle, von West nach Ost",
      northToSouth: "Ausgewählte Zelle, von Nord nach Süd",
      position: "Spalte {column}, Zeile {row}: Hangneigung {slope}°, illustrative Klasse {class} von 4",
    },
  },
  it: {
    heading: "Cosa realizzo",
    question: "Come si passa da un versante a una mappa web?",
    supporting: "Lavoro con i dati spaziali, la loro analisi e le mappe che li rendono utilizzabili. Il nostro progetto sulle frane, opera di un team di tre persone, è raccontato qui attraverso una sola cella di terreno.",
    stages: [
      { name: "Dati spaziali", detail: "Il nostro team ha allineato dieci layer, dalla pendenza all’uso del suolo, in modo che ogni cella descriva in tutti la stessa porzione di terreno.", invitation: "Segui la cella evidenziata." },
      { name: "Analisi", detail: "Abbiamo addestrato un Random Forest (tanti alberi decisionali che votano) su punti con e senza frane. Il suo punteggio è stato suddiviso in quattro classi di suscettibilità." },
      { name: "WebGIS", detail: "Ho pubblicato il risultato del team come WebGIS OpenLayers.", invitation: "Su questa mappa puoi selezionare qualsiasi cella e leggerne la classe." },
    ],
    map: {
      description: "Mappa di un versante inventato, visto dall’alto in verticale. Prima una vista ravvicinata di poche celle: le curve di livello e la griglia delle celle si allineano intorno a una cella evidenziata su un pendio ripido. Poi, a partire da quella cella, si estendono quattro classi di suscettibilità, le più alte sui pendii ripidi. Infine la vista si allarga all’intera mappa, con un fiume e una strada, e la cella evidenziata resta visibile.",
      illustrative: "Esempio illustrativo",
      note: "Versante e classi sono inventati. Non mostrano né l’area di studio né il risultato del progetto.",
      relief: "Curve di livello, griglia delle celle",
      scaleOne: "1 cella",
      scaleMany: "{n} celle",
      susceptibility: "Suscettibilità",
      lower: "minore",
      higher: "maggiore",
      cell: "Una cella",
      className: "Classe {class} su 4",
      input: "Colonna {column}, riga {row}, pendenza {slope}°",
      hint: "Seleziona una cella con un clic, un tocco o i tasti freccia.",
      keyboardHint: "I tasti freccia spostano la cella. Esc riporta alla pagina.",
      westToEast: "Cella selezionata, da ovest a est",
      northToSouth: "Cella selezionata, da nord a sud",
      position: "Colonna {column}, riga {row}: pendenza {slope}°, classe illustrativa {class} su 4",
    },
  },
};

/** Fills the placeholders of a text with the values of a cell. */
export const fillCellText = (text: string, values: Record<string, number>) => text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key]));
