import type { LocalizedSceneCopy } from "../scene.types";

type Label = "viewRegion" | "viewTown" | "venue" | "keyExtent" | "keyMarked";

/** `{n}` is the number of marked buildings and `{total}` the number in the town; both come from the geometry. */
export const locateCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "Regional context", text: "An invented valley with its municipalities, a river, two roads and three venues. One venue is marked." },
      { name: "Approach the town", text: "The view moves in to the town beside the marked venue. It is the same map at a larger scale." },
      { name: "Reveal the scenario extent", text: "A schematic flood-scenario extent appears along the river. It is drawn for this example, not taken from hazard data." },
      { name: "Mark the buildings it intersects", text: "Every building whose footprint shares area with the extent is marked: {n} of the {total} in the town." },
    ],
    note: "The valley, the venue and the extent are invented. The real dashboard reports ISPRA IdroGEO indicators per municipality; marking single buildings is a simplification made for this example.",
    labels: {
      viewRegion: "Regional view",
      viewTown: "Town view",
      venue: "Venue",
      keyExtent: "Schematic scenario extent",
      keyMarked: "Intersects the extent",
    },
  },
  de: {
    stops: [
      { name: "Regionaler Überblick", text: "Ein erfundenes Tal mit seinen Gemeinden, einem Fluss, zwei Straßen und drei Austragungsorten. Ein Austragungsort ist markiert." },
      { name: "An die Ortschaft heran", text: "Die Ansicht rückt an die Ortschaft neben dem markierten Austragungsort heran. Es ist dieselbe Karte in größerem Maßstab." },
      { name: "Szenariofläche zeigen", text: "Entlang des Flusses erscheint eine schematische Überflutungsfläche. Sie ist für dieses Beispiel gezeichnet und stammt nicht aus Gefährdungsdaten." },
      { name: "Überschneidungen markieren", text: "Markiert wird jedes Gebäude, dessen Grundriss sich mit der Fläche überschneidet: {n} von {total} in der Ortschaft." },
    ],
    note: "Tal, Austragungsort und Fläche sind erfunden. Das echte Dashboard zeigt IdroGEO-Indikatoren von ISPRA je Gemeinde; einzelne Gebäude zu markieren ist eine Vereinfachung für dieses Beispiel.",
    labels: {
      viewRegion: "Regionale Ansicht",
      viewTown: "Ortsansicht",
      venue: "Austragungsort",
      keyExtent: "Schematische Szenariofläche",
      keyMarked: "Schneidet die Fläche",
    },
  },
  it: {
    stops: [
      { name: "Contesto regionale", text: "Una valle inventata con i suoi comuni, un fiume, due strade e tre sedi di gara. Una sede è evidenziata." },
      { name: "Avvicinarsi al paese", text: "La vista si avvicina al paese accanto alla sede evidenziata. È la stessa mappa a una scala maggiore." },
      { name: "Mostrare l’estensione dello scenario", text: "Lungo il fiume compare un’estensione schematica dello scenario di alluvione. È disegnata per questo esempio, non ricavata da dati di pericolosità." },
      { name: "Evidenziare gli edifici intersecati", text: "Viene evidenziato ogni edificio la cui impronta si sovrappone all’estensione: {n} su {total} nel paese." },
    ],
    note: "La valle, la sede e l’estensione sono inventate. La dashboard reale riporta gli indicatori IdroGEO di ISPRA per comune; evidenziare i singoli edifici è una semplificazione fatta per questo esempio.",
    labels: {
      viewRegion: "Vista regionale",
      viewTown: "Vista del paese",
      venue: "Sede",
      keyExtent: "Estensione schematica",
      keyMarked: "Interseca l’estensione",
    },
  },
};
