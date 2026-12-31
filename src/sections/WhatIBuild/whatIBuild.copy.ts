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
  relief: string;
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
      description: "Drawing of an invented valley with a river, a road, a bridge and a few houses. First its relief with contour lines and one marked cell on a steep slope. Then four susceptibility classes spread over the same relief from that cell, the higher ones on the steep slopes. Last the same ground from straight above, as a map.",
      illustrative: "Illustrative example",
      note: "Valley and classes are invented. They show neither the study area nor the project’s result.",
      relief: "Contour lines, river, road",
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
      description: "Zeichnung eines erfundenen Tals mit Fluss, Straße, Brücke und einigen Häusern. Zuerst sein Relief mit Höhenlinien und einer markierten Zelle an einem steilen Hang. Dann breiten sich von dieser Zelle aus vier Suszeptibilitätsklassen über dasselbe Relief aus, die höheren an den steilen Hängen. Zuletzt dasselbe Gelände senkrecht von oben, als Karte.",
      illustrative: "Illustratives Beispiel",
      note: "Tal und Klassen sind erfunden. Sie zeigen weder das Untersuchungsgebiet noch das Ergebnis des Projekts.",
      relief: "Höhenlinien, Fluss, Straße",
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
      description: "Disegno di una valle inventata con un fiume, una strada, un ponte e alcune case. Prima il rilievo con le curve di livello e una cella evidenziata su un pendio ripido. Poi, a partire da quella cella, quattro classi di suscettibilità si estendono sullo stesso rilievo, le più alte sui pendii ripidi. Infine lo stesso terreno visto dall’alto, come mappa.",
      illustrative: "Esempio illustrativo",
      note: "Valle e classi sono inventate. Non mostrano né l’area di studio né il risultato del progetto.",
      relief: "Curve di livello, fiume, strada",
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
