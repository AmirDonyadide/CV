import type { Locale } from "../../sections/Hero/hero.types";

// The measurements beside the drawings that came before SAFE and FORECAST-sites, in one place. A name in braces is
// a number that the drawing's model works out from what is drawn: as the drawing moves, the number is painted with it.

export type ReadingName =
  | "area" | "corners" | "intersecting" | "shown" | "sameMarked" | "selected"
  | "height" | "along" | "offset" | "higher" | "indexed" | "oneCell" | "columns";

export const readings: Readonly<Record<Locale, Readonly<Record<ReadingName, string>>>> = {
  en: {
    area: "{change}% built area", corners: "{corners} corners", intersecting: "{marked} of {total} buildings marked", shown: "Layer on {shown}% of the map",
    sameMarked: "{n} of {total} in the whole layer", selected: "{n} buildings selected",
    height: "Relative height {height}", along: "{along}% of A–B", offset: "Offset {offset} drawing units", higher: "{n} of {total} cells in the higher class",
    indexed: "{indexed} of {total} cells have an index", oneCell: "Marked cell {before}", columns: "Columns {columns}, cards {cards}",
  },
  de: {
    area: "{change} % Gebäudefläche", corners: "{corners} Ecken", intersecting: "{marked} von {total} Gebäuden markiert", shown: "Ebene auf {shown} % der Karte",
    sameMarked: "{n} von {total} in der ganzen Ebene", selected: "{n} Gebäude ausgewählt",
    height: "Relative Höhe {height}", along: "{along} % von A–B", offset: "Versatz {offset} Zeicheneinheiten", higher: "{n} von {total} Zellen in der höheren Klasse",
    indexed: "{indexed} von {total} Zellen mit Index", oneCell: "Markierte Zelle {before}", columns: "Spalten {columns}, Karten {cards}",
  },
  it: {
    area: "{change}% area edificata", corners: "{corners} vertici", intersecting: "{marked} edifici su {total} segnati", shown: "Layer sul {shown}% della mappa",
    sameMarked: "{n} su {total} nell’intero layer", selected: "{n} edifici selezionati",
    height: "Altezza relativa {height}", along: "{along}% di A–B", offset: "Scarto {offset} unità di disegno", higher: "{n} celle su {total} nella classe più alta",
    indexed: "{indexed} celle su {total} con indice", oneCell: "Cella segnata {before}", columns: "Colonne {columns}, schede {cards}",
  },
};
