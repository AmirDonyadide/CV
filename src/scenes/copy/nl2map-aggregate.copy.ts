import type { LocalizedSceneCopy } from "../scene.types";

type Label =
  | "placeholder" | "prompt" | "operation"
  | "keyFootprint" | "keyGap" | "keyMerged"
  | "countBefore" | "countAfter";

export const aggregateCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "Two buildings", text: "Two separate footprints. Their facing walls are the same length and a narrow strip apart." },
      { name: "Read the prompt", text: "The written prompt asks to merge the two buildings. Both footprints are still separate." },
      { name: "Inspect the gap", text: "The operation is aggregation, and its target is this pair. The gap between the facing walls is the part that will be bridged." },
      { name: "One footprint", text: "The gap is bridged. One closed outline replaces two, and no wall is left inside it." },
    ],
    note: "Geometry and prompt were drawn for this page. Whether two buildings should merge depends on the map scale and on rules this example does not test; it shows the operation, not a result of the thesis pipeline.",
    labels: {
      placeholder: "Prompt for the map",
      prompt: "Merge the two buildings.",
      operation: "Aggregate · pair",
      keyFootprint: "Footprint",
      keyGap: "Gap",
      keyMerged: "Merged footprint",
      countBefore: "2 footprints",
      countAfter: "1 footprint",
    },
  },
  de: {
    stops: [
      { name: "Zwei Gebäude", text: "Zwei getrennte Grundrisse. Ihre einander zugewandten Wände sind gleich lang und nur einen schmalen Streifen voneinander entfernt." },
      { name: "Prompt lesen", text: "Der geschriebene Prompt verlangt, die beiden Gebäude zusammenzuführen. Noch sind es zwei Grundrisse." },
      { name: "Lücke prüfen", text: "Die Operation ist Zusammenführen, ihr Ziel ist dieses Paar. Die Lücke zwischen den einander zugewandten Wänden ist der Teil, der überbrückt wird." },
      { name: "Ein Grundriss", text: "Die Lücke ist überbrückt. Ein geschlossener Umriss ersetzt zwei, und in seinem Inneren bleibt keine Wand zurück." },
    ],
    note: "Geometrie und Prompt wurden für diese Seite gezeichnet. Ob zwei Gebäude zusammengeführt werden sollten, hängt vom Kartenmaßstab und von Regeln ab, die dieses Beispiel nicht prüft; es zeigt die Operation, kein Ergebnis der Pipeline der Masterarbeit.",
    labels: {
      placeholder: "Prompt zur Karte",
      prompt: "Führe die beiden Gebäude zusammen.",
      operation: "Zusammenführen · Paar",
      keyFootprint: "Grundriss",
      keyGap: "Lücke",
      keyMerged: "Zusammengeführt",
      countBefore: "2 Grundrisse",
      countAfter: "1 Grundriss",
    },
  },
  it: {
    stops: [
      { name: "Due edifici", text: "Due impronte distinte. I muri che si fronteggiano hanno la stessa lunghezza e sono separati da una striscia stretta." },
      { name: "Leggere il prompt", text: "Il prompt scritto chiede di unire i due edifici. Le impronte sono ancora due." },
      { name: "Esaminare il varco", text: "L’operazione è la fusione e il suo bersaglio è questa coppia. Il varco tra i due muri affacciati è la parte che verrà colmata." },
      { name: "Un’unica impronta", text: "Il varco è colmato. Un solo contorno chiuso sostituisce i due, e al suo interno non resta alcun muro." },
    ],
    note: "Geometria e prompt sono stati disegnati per questa pagina. Se due edifici vadano fusi dipende dalla scala della mappa e da regole che questo esempio non verifica; mostra l’operazione, non un risultato della pipeline della tesi.",
    labels: {
      placeholder: "Prompt per la mappa",
      prompt: "Unisci i due edifici.",
      operation: "Fusione · coppia",
      keyFootprint: "Impronta",
      keyGap: "Varco",
      keyMerged: "Impronta fusa",
      countBefore: "2 impronte",
      countAfter: "1 impronta",
    },
  },
};
