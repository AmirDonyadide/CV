import type { LocalizedSceneCopy } from "../scene.types";

type Label = "scenario" | "base" | "keyExtent" | "keyMarked" | "slider" | "sliderValue";

export const compareCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "Base map", text: "The town at close range: river, roads, buildings and the venue. The divider sits near the left edge." },
      { name: "Move the divider", text: "The divider moves to the right. Left of it the scenario layer is shown; right of it, the base map." },
      { name: "Hold the split", text: "Both sides show the same place at the same scale and the same moment. The extent stops at the divider because the layer is cut there, not because the water ends." },
      { name: "Scenario layer", text: "The divider is near the right edge and almost the whole scenario layer is visible. Nothing on the map has moved." },
    ],
    note: "A comparison of two layers of one invented map. The divider is a drawing device of this page, not a control taken from the dashboard. The moving edge is a display boundary; it does not show a flood advancing or receding.",
    labels: {
      scenario: "Scenario layer",
      base: "Base map",
      keyExtent: "Schematic scenario extent",
      keyMarked: "Intersects the extent",
      slider: "Position of the divider between the scenario layer and the base map",
      sliderValue: "Scenario layer {scenario}%, base map {base}%",
    },
  },
  de: {
    stops: [
      { name: "Basiskarte", text: "Die Ortschaft aus der Nähe: Fluss, Straßen, Gebäude und der Austragungsort. Die Trennlinie steht nahe am linken Rand." },
      { name: "Trennlinie verschieben", text: "Die Trennlinie wandert nach rechts. Links von ihr ist die Szenario-Ebene zu sehen, rechts die Basiskarte." },
      { name: "Teilung halten", text: "Beide Seiten zeigen denselben Ort im selben Maßstab und zum selben Zeitpunkt. Die Fläche endet an der Trennlinie, weil die Ebene dort abgeschnitten ist, nicht weil das Wasser dort endet." },
      { name: "Szenario-Ebene", text: "Die Trennlinie steht nahe am rechten Rand, fast die ganze Szenario-Ebene ist sichtbar. Auf der Karte hat sich nichts bewegt." },
    ],
    note: "Ein Vergleich zweier Ebenen einer erfundenen Karte. Die Trennlinie ist ein Darstellungsmittel dieser Seite, kein aus dem Dashboard übernommenes Bedienelement. Die bewegte Kante ist eine Darstellungsgrenze; sie zeigt kein vorrückendes oder zurückweichendes Hochwasser.",
    labels: {
      scenario: "Szenario-Ebene",
      base: "Basiskarte",
      keyExtent: "Schematische Szenariofläche",
      keyMarked: "Schneidet die Fläche",
      slider: "Position der Trennlinie zwischen Szenario-Ebene und Basiskarte",
      sliderValue: "Szenario-Ebene {scenario} %, Basiskarte {base} %",
    },
  },
  it: {
    stops: [
      { name: "Mappa di base", text: "Il paese da vicino: fiume, strade, edifici e la sede di gara. Il divisore è vicino al bordo sinistro." },
      { name: "Spostare il divisore", text: "Il divisore si sposta verso destra. Alla sua sinistra si vede il layer dello scenario, alla sua destra la mappa di base." },
      { name: "Mantenere la divisione", text: "I due lati mostrano lo stesso luogo, alla stessa scala e nello stesso momento. L’estensione si ferma al divisore perché lì il layer è tagliato, non perché lì finisca l’acqua." },
      { name: "Layer dello scenario", text: "Il divisore è vicino al bordo destro e quasi tutto il layer dello scenario è visibile. Sulla mappa non si è mosso nulla." },
    ],
    note: "Un confronto tra due layer di una mappa inventata. Il divisore è un espediente grafico di questa pagina, non un controllo ripreso dalla dashboard. Il bordo mobile è un limite di visualizzazione; non mostra un’alluvione che avanza o si ritira.",
    labels: {
      scenario: "Layer dello scenario",
      base: "Mappa di base",
      keyExtent: "Estensione schematica",
      keyMarked: "Interseca l’estensione",
      slider: "Posizione del divisore tra il layer dello scenario e la mappa di base",
      sliderValue: "Layer dello scenario {scenario}%, mappa di base {base}%",
    },
  },
};
