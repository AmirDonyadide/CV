import type { LocalizedSceneCopy } from "../scene.types";

type Label = "keyPolygon" | "keySelected" | "keyChanged" | "keyValue" | "count";

/** `{changed}` and `{unchanged}` are cell counts and `{percent}` the applied change; all come from the model. */
export const maskCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "Raster layer", text: "A raster layer whose cells hold values between 0 and 1. Brighter cells hold higher values." },
      { name: "Trace a polygon", text: "A polygon is drawn over the layer. It marks the area the scenario applies to." },
      { name: "Select the cells", text: "Cells are tested by their centres: {changed} centres lie inside the polygon, {unchanged} outside. Only the cells inside are selected." },
      { name: "Apply the change", text: "The selected cells are raised by {percent}%. All {unchanged} cells outside the polygon keep exactly the value they had." },
    ],
    note: "Invented values. Selecting cells by their centres is the default of the rasterization call in LayerAlterator’s public code, and a percentage is one of the two kinds of change the tool applies (the other is a fixed value). For land-cover fraction layers the tool then rescales the fractions to sum to 1; that step is not drawn.",
    labels: {
      keyPolygon: "Polygon",
      keySelected: "Centre inside",
      keyChanged: "Changed cell",
      keyValue: "Lower to higher value",
      count: "{changed} changed · {unchanged} unchanged",
    },
  },
  de: {
    stops: [
      { name: "Rasterebene", text: "Eine Rasterebene mit Zellwerten zwischen 0 und 1. Hellere Zellen haben höhere Werte." },
      { name: "Polygon zeichnen", text: "Über die Ebene wird ein Polygon gezeichnet. Es markiert das Gebiet, für das das Szenario gilt." },
      { name: "Zellen auswählen", text: "Geprüft wird der Mittelpunkt jeder Zelle: {changed} Mittelpunkte liegen im Polygon, {unchanged} außerhalb. Nur die Zellen im Polygon werden ausgewählt." },
      { name: "Änderung anwenden", text: "Die ausgewählten Zellen werden um {percent} % erhöht. Alle {unchanged} Zellen außerhalb des Polygons behalten genau ihren bisherigen Wert." },
    ],
    note: "Erfundene Werte. Die Auswahl über den Zellmittelpunkt ist die Voreinstellung des Rasterungsaufrufs im öffentlichen Code von LayerAlterator, und ein Prozentsatz ist eine der beiden Änderungsarten des Werkzeugs (die andere ist ein Festwert). Bei Ebenen mit Landbedeckungsanteilen skaliert das Werkzeug die Anteile anschließend so, dass sie zusammen 1 ergeben; dieser Schritt ist nicht gezeichnet.",
    labels: {
      keyPolygon: "Polygon",
      keySelected: "Mittelpunkt innen",
      keyChanged: "Geänderte Zelle",
      keyValue: "Niedriger bis höherer Wert",
      count: "{changed} geändert · {unchanged} unverändert",
    },
  },
  it: {
    stops: [
      { name: "Layer raster", text: "Un layer raster con valori di cella tra 0 e 1. Le celle più chiare hanno valori più alti." },
      { name: "Tracciare un poligono", text: "Sul layer si disegna un poligono. Delimita l’area a cui si applica lo scenario." },
      { name: "Selezionare le celle", text: "Per ogni cella si controlla il centro: {changed} centri ricadono nel poligono, {unchanged} fuori. Si selezionano solo le celle interne." },
      { name: "Applicare la modifica", text: "Le celle selezionate aumentano del {percent}%. Tutte le {unchanged} celle esterne al poligono mantengono esattamente il valore che avevano." },
    ],
    note: "Valori inventati. La selezione in base al centro della cella è l’impostazione predefinita della chiamata di rasterizzazione nel codice pubblico di LayerAlterator, e una percentuale è uno dei due tipi di modifica che lo strumento applica (l’altro è un valore fisso). Per i layer di frazioni di copertura del suolo lo strumento riscala poi le frazioni perché la loro somma sia 1; questo passaggio non è disegnato.",
    labels: {
      keyPolygon: "Poligono",
      keySelected: "Centro interno",
      keyChanged: "Cella modificata",
      keyValue: "Da valore più basso a più alto",
      count: "{changed} modificate · {unchanged} invariate",
    },
  },
};
