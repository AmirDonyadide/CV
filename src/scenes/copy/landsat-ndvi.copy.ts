import type { LocalizedSceneCopy } from "../scene.types";

type Label = "red" | "nir" | "index" | "formula" | "worked" | "keyFollowed" | "keyMissing" | "keyUndefined";

/** `{nir}`, `{red}` and `{ndvi}` are the followed cell's values, formatted for the page language. */
export const ndviCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "Two co-registered bands", text: "Red and near-infrared reflectance for the same 49 cells. Cell for cell, the two grids cover the same ground." },
      { name: "The index formula", text: "NDVI compares the two bands: the difference of near infrared and red, divided by their sum." },
      { name: "Follow one cell", text: "One vegetated cell, marked in both bands: ({nir} − {red}) / ({nir} + {red}) = {ndvi}. The result goes to the same cell of the index grid." },
      { name: "Computed index", text: "Every cell is computed the same way. One cell has no red value and one has zero in both bands; both stay without an index." },
    ],
    note: "Invented reflectance values on a 7 × 7 grid. LandsatToolkit computes indices such as NDVI from Landsat 7–9 bands; this drawing shows the formula, not the package’s output.",
    labels: {
      red: "Red",
      nir: "NIR",
      index: "NDVI",
      formula: "NDVI = (NIR − Red) / (NIR + Red)",
      worked: "({nir} − {red}) / ({nir} + {red}) = {ndvi}",
      keyFollowed: "Followed cell",
      keyMissing: "No data",
      keyUndefined: "0 / 0, undefined",
    },
  },
  de: {
    stops: [
      { name: "Zwei deckungsgleiche Bänder", text: "Reflektanz im Rot und im nahen Infrarot für dieselben 49 Zellen. Zelle für Zelle decken beide Raster dieselbe Fläche ab." },
      { name: "Die Indexformel", text: "Der NDVI vergleicht die beiden Bänder: die Differenz aus nahem Infrarot und Rot, geteilt durch ihre Summe." },
      { name: "Einer Zelle folgen", text: "Eine bewachsene Zelle, in beiden Bändern markiert: ({nir} − {red}) / ({nir} + {red}) = {ndvi}. Das Ergebnis kommt in dieselbe Zelle des Indexrasters." },
      { name: "Berechneter Index", text: "Jede Zelle wird auf dieselbe Weise berechnet. Einer Zelle fehlt der Rot-Wert, in einer anderen sind beide Bänder null; beide bleiben ohne Index." },
    ],
    note: "Erfundene Reflektanzwerte auf einem 7×7-Raster. LandsatToolkit berechnet Indizes wie den NDVI aus Bändern von Landsat 7–9; diese Zeichnung zeigt die Formel, nicht die Ausgabe des Pakets.",
    labels: {
      red: "Rot",
      nir: "NIR",
      index: "NDVI",
      formula: "NDVI = (NIR − Rot) / (NIR + Rot)",
      worked: "({nir} − {red}) / ({nir} + {red}) = {ndvi}",
      keyFollowed: "Verfolgte Zelle",
      keyMissing: "Keine Daten",
      keyUndefined: "0 / 0, nicht definiert",
    },
  },
  it: {
    stops: [
      { name: "Due bande coregistrate", text: "Riflettanza nel rosso e nel vicino infrarosso per le stesse 49 celle. Cella per cella, le due griglie coprono lo stesso terreno." },
      { name: "La formula dell’indice", text: "L’NDVI confronta le due bande: la differenza tra vicino infrarosso e rosso, divisa per la loro somma." },
      { name: "Seguire una cella", text: "Una cella con vegetazione, evidenziata in entrambe le bande: ({nir} − {red}) / ({nir} + {red}) = {ndvi}. Il risultato va nella stessa cella della griglia dell’indice." },
      { name: "Indice calcolato", text: "Ogni cella è calcolata allo stesso modo. A una cella manca il valore del rosso e in un’altra entrambe le bande valgono zero; tutte e due restano senza indice." },
    ],
    note: "Valori di riflettanza inventati su una griglia 7 × 7. LandsatToolkit calcola indici come l’NDVI dalle bande di Landsat 7–9; questo disegno mostra la formula, non l’output del pacchetto.",
    labels: {
      red: "Rosso",
      nir: "NIR",
      index: "NDVI",
      formula: "NDVI = (NIR − Rosso) / (NIR + Rosso)",
      worked: "({nir} − {red}) / ({nir} + {red}) = {ndvi}",
      keyFollowed: "Cella seguita",
      keyMissing: "Nessun dato",
      keyUndefined: "0 / 0, non definito",
    },
  },
};
