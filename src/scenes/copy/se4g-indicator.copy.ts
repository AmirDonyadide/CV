import type { LocalizedSceneCopy } from "../scene.types";

type Label =
  | "panelIdle" | "panelTitle"
  | "rowPopulation" | "rowBuildings" | "rowBusiness"
  | "keySelection" | "keyLinked" | "keyScenarios";

/** `{n}` is the number of buildings inside the selected municipality; it comes from the geometry. */
export const indicatorCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "The same valley", text: "The town and its neighbours on the map, and an empty indicator panel beside it." },
      { name: "Select a municipality", text: "One municipality is selected. Its boundary is drawn in, and the panel now belongs to it." },
      { name: "Read its indicators", text: "The panel lists indicator rows for that municipality. Each row is reported for three flood scenarios: low, medium and high." },
      { name: "Link row and buildings", text: "The buildings row and the {n} buildings inside the boundary are highlighted together: the row is a summary of the municipality’s buildings, not a list of them." },
    ],
    note: "Invented map, no values. In the real dashboard the rows hold ISPRA IdroGEO indicators, one figure per municipality and scenario; highlighting single buildings is a simplification made for this example. The three scenarios can overlap, so their counts are not parts of one total.",
    labels: {
      panelIdle: "No municipality selected",
      panelTitle: "Selected municipality",
      rowPopulation: "Population",
      rowBuildings: "Buildings",
      rowBusiness: "Business units",
      keySelection: "Selected municipality",
      keyLinked: "Linked row and buildings",
      keyScenarios: "Low, medium, high scenario",
    },
  },
  de: {
    stops: [
      { name: "Dasselbe Tal", text: "Die Ortschaft und ihre Nachbarn auf der Karte, daneben ein leeres Indikatorfeld." },
      { name: "Gemeinde auswählen", text: "Eine Gemeinde ist ausgewählt. Ihre Grenze wird eingezeichnet, und das Feld gehört nun zu ihr." },
      { name: "Indikatoren lesen", text: "Das Feld listet die Indikatorzeilen dieser Gemeinde auf. Jede Zeile wird für drei Hochwasserszenarien angegeben: niedrig, mittel und hoch." },
      { name: "Zeile und Gebäude verknüpfen", text: "Die Zeile „Gebäude“ und die {n} Gebäude innerhalb der Grenze werden gemeinsam hervorgehoben: Die Zeile fasst die Gebäude der Gemeinde zusammen, sie listet sie nicht einzeln auf." },
    ],
    note: "Erfundene Karte, keine Werte. Im echten Dashboard enthalten die Zeilen IdroGEO-Indikatoren von ISPRA, je Gemeinde und Szenario eine Zahl; einzelne Gebäude hervorzuheben ist eine Vereinfachung für dieses Beispiel. Die drei Szenarien können sich überschneiden, ihre Zahlen sind deshalb keine Teile einer Gesamtsumme.",
    labels: {
      panelIdle: "Keine Gemeinde ausgewählt",
      panelTitle: "Ausgewählte Gemeinde",
      rowPopulation: "Bevölkerung",
      rowBuildings: "Gebäude",
      rowBusiness: "Betriebs\u00ADstätten",
      keySelection: "Ausgewählte Gemeinde",
      keyLinked: "Verknüpfte Zeile und Gebäude",
      keyScenarios: "Szenario niedrig, mittel, hoch",
    },
  },
  it: {
    stops: [
      { name: "La stessa valle", text: "Il paese e i comuni vicini sulla mappa e, accanto, un pannello di indicatori ancora vuoto." },
      { name: "Selezionare un comune", text: "Un comune è selezionato. Il suo confine viene tracciato e il pannello ora si riferisce a quel comune." },
      { name: "Leggere gli indicatori", text: "Il pannello elenca le righe degli indicatori di quel comune. Ogni riga è riportata per tre scenari di alluvione: basso, medio e alto." },
      { name: "Collegare riga ed edifici", text: "La riga «Edifici» e i {n} edifici dentro il confine vengono evidenziati insieme: la riga riassume gli edifici del comune, non li elenca uno per uno." },
    ],
    note: "Mappa inventata, nessun valore. Nella dashboard reale le righe contengono gli indicatori IdroGEO di ISPRA, un valore per comune e per scenario; evidenziare i singoli edifici è una semplificazione fatta per questo esempio. I tre scenari possono sovrapporsi, quindi i loro conteggi non sono parti di un unico totale.",
    labels: {
      panelIdle: "Nessun comune selezionato",
      panelTitle: "Comune selezionato",
      rowPopulation: "Popolazione",
      rowBuildings: "Edifici",
      rowBusiness: "Unità locali",
      keySelection: "Comune selezionato",
      keyLinked: "Riga ed edifici collegati",
      keyScenarios: "Scenario basso, medio, alto",
    },
  },
};
