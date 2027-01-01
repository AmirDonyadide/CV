import type { Locale } from "../sections/Hero/hero.types";
import type { SceneId } from "./scenes.registry";

/**
 * Title and one-sentence summary of every scene. They are loaded with the
 * page, not with the drawing, so a chapter link, a placeholder and a failed
 * load can all say what the example shows.
 */
export interface SceneTitle {
  title: string;
  summary: string;
}

export interface SceneUiCopy {
  /** Tag on every scene: the drawing is an example, not project output. */
  illustrative: string;
  /** Accessible name of the step buttons. */
  stepsLabel: string;
  /** "Step 2 of 4" */
  stepOf: (step: number | string, total: number) => string;
  loading: string;
  /** Shown with the summary when a drawing cannot be loaded. */
  loadFailed: string;
  /** Shown alone, for a drawing that has no summary to stand in for it. */
  drawingMissing: string;
  /** Heading of the case-study section that holds the later chapters. */
  howItWorks: string;
  /** Accessible name of the chapter links. */
  chaptersLabel: string;
  /** Under a drawing whose divider the visitor moves. */
  dragHint: string;
  /** Said while a drawing follows its steps and nothing has been chosen by hand. */
  follows: string;
  /** Heads the words of a choice made by hand, where the text of a step stands otherwise. */
  yourChoice: string;
  /** Ends a choice made by hand and gives the drawing back to the scroll position and the step buttons. */
  resume: string;
}

export const sceneUiCopy: Record<Locale, SceneUiCopy> = {
  en: {
    illustrative: "Illustrative example",
    stepsLabel: "Steps of this example",
    stepOf: (step, total) => `Step ${step} of ${total}`,
    loading: "Loading the illustration",
    loadFailed: "The drawing could not be loaded. The example in words:",
    drawingMissing: "The drawing could not be loaded.",
    howItWorks: "How it works",
    chaptersLabel: "Examples on this page",
    dragHint: "Drag to compare",
    follows: "Follows the steps below",
    yourChoice: "Your choice",
    resume: "Back to the walkthrough",
  },
  de: {
    illustrative: "Illustratives Beispiel",
    stepsLabel: "Schritte dieses Beispiels",
    stepOf: (step, total) => `Schritt ${step} von ${total}`,
    loading: "Darstellung wird geladen",
    loadFailed: "Die Zeichnung konnte nicht geladen werden. Das Beispiel in Worten:",
    drawingMissing: "Die Zeichnung konnte nicht geladen werden.",
    howItWorks: "So funktioniert es",
    chaptersLabel: "Beispiele auf dieser Seite",
    dragHint: "Zum Vergleichen ziehen",
    follows: "Folgt den Schritten unten",
    yourChoice: "Ihre Auswahl",
    resume: "Zurück zum Ablauf",
  },
  it: {
    illustrative: "Esempio illustrativo",
    stepsLabel: "Passaggi di questo esempio",
    stepOf: (step, total) => `Passaggio ${step} di ${total}`,
    loading: "Caricamento dell’illustrazione",
    loadFailed: "Non è stato possibile caricare il disegno. L’esempio a parole:",
    drawingMissing: "Non è stato possibile caricare il disegno.",
    howItWorks: "Come funziona",
    chaptersLabel: "Esempi in questa pagina",
    dragHint: "Trascina per confrontare",
    follows: "Segue i passaggi qui sotto",
    yourChoice: "La tua scelta",
    resume: "Torna alla sequenza",
  },
};

export const sceneTitles: Record<Locale, Record<SceneId, SceneTitle>> = {
  en: {
    "safe-address": {
      title: "One address, two towns",
      summary: "An independent example with an invented address. Two towns have its street and number, and only the postcode tells them apart. The building is found, and the unit stays unresolved.",
    },
    "safe-requests": {
      title: "Several records, one request",
      summary: "Five invented records lead to seven search forms and three distinct requests. The same text with another postcode stays a request of its own, and every request can be followed back to its records.",
    },
    "safe-precision": {
      title: "Where precision stops",
      summary: "Three invented results: a confirmed building with a point, a confirmed street without one, and three candidates that nothing tells apart. Beside them, two records that never had a candidate.",
    },
    "forecast-linked": {
      title: "One selection, every view",
      summary: "An invented dashboard. Choosing a plant on the map changes the chart and the value beside it, the year moves along the series, and a second output data set shows the difference.",
    },
    "forecast-inspect": {
      title: "No value is not zero",
      summary: "The same dashboard with a gap in one series, a true zero in another, and a total that says how many plants reported.",
    },
    "forecast-compare": {
      title: "Compare like with like",
      summary: "Two output data sets compared by energy demand, production cost and investment. Unit and scale change together, and where a comparison is not possible the dashboard says so.",
    },
    "nl2map-edit": {
      title: "One prompt, two edits",
      summary: "In this scripted example the garage disappears and the building keeps its L shape with 6 of its 30 corners.",
    },
    "nl2map-remove": {
      title: "Remove a detached garage",
      summary: "A prompt asks to remove garages. The example marks one detached garage, removes it and leaves the three houses exactly where they were.",
    },
    "nl2map-simplify": {
      title: "Simplify a footprint",
      summary: "A prompt asks for a simpler outline. Small offsets collapse onto the main walls, while the building keeps its shape, its orientation and its large recess.",
    },
    "nl2map-aggregate": {
      title: "Merge two footprints",
      summary: "A prompt asks to merge two buildings. The narrow gap between them is bridged, and the result is one closed footprint.",
    },
    "se4g-locate": {
      title: "From venue to town",
      summary: "A venue is located in an invented valley, the view moves in to its town, and a schematic flood extent shows which buildings it intersects.",
    },
    "se4g-compare": {
      title: "Compare two layers",
      summary: "A divider moves across one map. Both sides show the same place at the same scale; only the visible layer changes.",
    },
    "se4g-indicator": {
      title: "From map to indicator",
      summary: "A municipality is selected on the map and linked to its indicator rows. The buildings row and the buildings on the map are highlighted together.",
    },
    "landslide-profile": {
      title: "Read a terrain profile",
      summary: "A sample point moves along a line across a contour map, and its elevation is traced on a profile below.",
    },
    "landslide-layers": {
      title: "Align the input layers",
      summary: "Terrain, slope and land use are separate layers of one area. Brought into register, they feed an illustrative susceptibility surface.",
    },
    "landslide-exposure": {
      title: "From susceptibility to exposure",
      summary: "A susceptible zone is laid over the same area, then the settlements. Three settlements fall inside the zone.",
    },
    "landsat-ndvi": {
      title: "Two bands, one index",
      summary: "Red and near-infrared grids of the same cells are combined into NDVI, one cell at a time.",
    },
    "layeralterator-mask": {
      title: "Change inside a polygon",
      summary: "A polygon selects cells of a raster layer. The selected cells change; every cell outside keeps its value.",
    },
    "poliyoga-reflow": {
      title: "One page, three widths",
      summary: "A page with three class cards narrows from a desktop window to a phone. The same cards wrap and then stack, and the navigation folds into a menu.",
    },
    "classifier-sort": {
      title: "Two classes",
      summary: "Four example drawings pass through a classifier symbol and settle into two groups: car and not car.",
    },
  },
  de: {
    "safe-address": {
      title: "Eine Adresse, zwei Orte",
      summary: "Ein unabhängiges Beispiel mit einer erfundenen Adresse. Straße und Hausnummer gibt es in zwei Orten, und nur die Postleitzahl unterscheidet sie. Das Gebäude wird gefunden, die Einheit bleibt offen.",
    },
    "safe-requests": {
      title: "Mehrere Datensätze, eine Anfrage",
      summary: "Fünf erfundene Datensätze führen zu sieben Suchformen und drei verschiedenen Anfragen. Derselbe Text mit einer anderen Postleitzahl bleibt eine eigene Anfrage, und jede Anfrage lässt sich zu ihren Datensätzen zurückverfolgen.",
    },
    "safe-precision": {
      title: "Wo die Genauigkeit endet",
      summary: "Drei erfundene Ergebnisse: ein bestätigtes Gebäude mit Punkt, eine bestätigte Straße ohne Punkt und drei Kandidaten, die nichts unterscheidet. Daneben zwei Datensätze, die nie einen Kandidaten hatten.",
    },
    "forecast-linked": {
      title: "Eine Auswahl, alle Ansichten",
      summary: "Ein erfundenes Dashboard. Wer auf der Karte ein Werk wählt, ändert das Diagramm und den Wert daneben; das Jahr wandert entlang der Reihe, und ein zweiter Ergebnisdatensatz zeigt die Differenz.",
    },
    "forecast-inspect": {
      title: "Kein Wert ist nicht null",
      summary: "Dasselbe Dashboard mit einer Lücke in einer Reihe, einer echten Null in einer anderen und einer Summe, die sagt, wie viele Werke gemeldet haben.",
    },
    "forecast-compare": {
      title: "Gleiches mit Gleichem vergleichen",
      summary: "Zwei Ergebnisdatensätze im Vergleich nach Energiebedarf, Produktionskosten und Investitionen. Einheit und Skala wechseln gemeinsam, und wo kein Vergleich möglich ist, sagt es das Dashboard.",
    },
    "nl2map-edit": {
      title: "Eine Anweisung, zwei Änderungen",
      summary: "In dieser vorgezeichneten Animation entfällt die Garage. Das Haus behält seine L-\u2060Form mit 6 von 30 Ecken.",
    },
    "nl2map-remove": {
      title: "Eine freistehende Garage entfernen",
      summary: "Ein Prompt verlangt, Garagen zu entfernen. Das Beispiel markiert eine freistehende Garage, entfernt sie und lässt die drei Häuser genau an ihrem Platz.",
    },
    "nl2map-simplify": {
      title: "Einen Grundriss vereinfachen",
      summary: "Ein Prompt verlangt einen einfacheren Umriss. Kleine Versätze gehen in den Hauptwänden auf; Form, Ausrichtung und der große Rücksprung des Gebäudes bleiben erhalten.",
    },
    "nl2map-aggregate": {
      title: "Zwei Grundrisse zusammenführen",
      summary: "Ein Prompt verlangt, zwei Gebäude zusammenzuführen. Die schmale Lücke zwischen ihnen wird überbrückt, und es entsteht ein geschlossener Grundriss.",
    },
    "se4g-locate": {
      title: "Vom Austragungsort zur Ortschaft",
      summary: "In einem erfundenen Tal wird ein Austragungsort verortet, die Ansicht rückt an seine Ortschaft heran, und eine schematische Überflutungsfläche zeigt, welche Gebäude sie schneidet.",
    },
    "se4g-compare": {
      title: "Zwei Ebenen vergleichen",
      summary: "Eine Trennlinie wandert über eine Karte. Beide Seiten zeigen denselben Ort im selben Maßstab; nur die sichtbare Ebene wechselt.",
    },
    "se4g-indicator": {
      title: "Von der Karte zum Indikator",
      summary: "Eine Gemeinde wird auf der Karte ausgewählt und mit ihren Indikatorzeilen verknüpft. Die Zeile „Gebäude“ und die Gebäude auf der Karte werden gemeinsam hervorgehoben.",
    },
    "landslide-profile": {
      title: "Ein Geländeprofil lesen",
      summary: "Ein Messpunkt wandert auf einer Linie über eine Höhenlinienkarte, und darunter entsteht das Profil seiner Höhe.",
    },
    "landslide-layers": {
      title: "Die Eingangsebenen ausrichten",
      summary: "Gelände, Hangneigung und Landnutzung sind getrennte Ebenen desselben Gebiets. Passgenau übereinandergelegt, ergeben sie eine illustrative Suszeptibilitätsfläche.",
    },
    "landslide-exposure": {
      title: "Von der Suszeptibilität zur Exposition",
      summary: "Über dasselbe Gebiet wird eine suszeptible Zone gelegt, danach die Siedlungen. Drei Siedlungen liegen in der Zone.",
    },
    "landsat-ndvi": {
      title: "Zwei Bänder, ein Index",
      summary: "Die Raster für Rot und nahes Infrarot mit denselben Zellen werden Zelle für Zelle zum NDVI verrechnet.",
    },
    "layeralterator-mask": {
      title: "Ändern innerhalb eines Polygons",
      summary: "Ein Polygon wählt Zellen einer Rasterebene aus. Die ausgewählten Zellen ändern sich; jede Zelle außerhalb behält ihren Wert.",
    },
    "poliyoga-reflow": {
      title: "Eine Seite, drei Breiten",
      summary: "Eine Seite mit drei Kurskarten wird vom Desktop-Fenster auf Handybreite verengt. Dieselben Karten brechen um und stapeln sich dann, und die Navigation wird zum Menü.",
    },
    "classifier-sort": {
      title: "Zwei Klassen",
      summary: "Vier Beispielzeichnungen durchlaufen ein Klassifikator-Symbol und ordnen sich in zwei Gruppen ein: Auto und kein Auto.",
    },
  },
  it: {
    "safe-address": {
      title: "Un indirizzo, due località",
      summary: "Un esempio indipendente con un indirizzo inventato. La sua via e il suo numero esistono in due località, e solo il codice postale le distingue. L’edificio viene individuato, l’unità resta irrisolta.",
    },
    "safe-requests": {
      title: "Più record, una richiesta",
      summary: "Cinque record inventati portano a sette forme di ricerca e a tre richieste distinte. Lo stesso testo con un altro codice postale resta una richiesta a sé, e ogni richiesta si può ricondurre ai suoi record.",
    },
    "safe-precision": {
      title: "Dove si ferma la precisione",
      summary: "Tre risultati inventati: un edificio confermato con un punto, una via confermata senza punto e tre candidati che nulla distingue. Accanto, due record che non hanno mai avuto un candidato.",
    },
    "forecast-linked": {
      title: "Una selezione, tutte le viste",
      summary: "Una dashboard inventata. Scegliere un impianto sulla mappa cambia il grafico e il valore accanto; l’anno scorre lungo la serie e un secondo insieme di risultati mostra la differenza.",
    },
    "forecast-inspect": {
      title: "Nessun valore non è zero",
      summary: "La stessa dashboard con una lacuna in una serie, un vero zero in un’altra e un totale che dice quanti impianti hanno fornito un valore.",
    },
    "forecast-compare": {
      title: "Confrontare grandezze uguali",
      summary: "Due insiemi di risultati confrontati per domanda di energia, costo di produzione e investimenti. Unità e scala cambiano insieme e, dove il confronto non è possibile, la dashboard lo dice.",
    },
    "nl2map-edit": {
      title: "Un comando, due modifiche",
      summary: "In questa animazione preparata per il sito, il garage scompare e l’edificio conserva la forma a L con 6 dei 30 vertici.",
    },
    "nl2map-remove": {
      title: "Rimuovere un garage isolato",
      summary: "Un prompt chiede di rimuovere i garage. L’esempio evidenzia un garage isolato, lo rimuove e lascia le tre case esattamente dov’erano.",
    },
    "nl2map-simplify": {
      title: "Semplificare un’impronta",
      summary: "Un prompt chiede un contorno più semplice. I piccoli scostamenti si allineano ai muri principali, mentre l’edificio conserva la forma, l’orientamento e l’ampia rientranza.",
    },
    "nl2map-aggregate": {
      title: "Fondere due impronte",
      summary: "Un prompt chiede di unire due edifici. Lo stretto varco che li separa viene colmato e ne risulta un’unica impronta chiusa.",
    },
    "se4g-locate": {
      title: "Dalla sede di gara al paese",
      summary: "In una valle inventata si individua una sede di gara, la vista si avvicina al suo paese e un’estensione schematica dell’alluvione mostra quali edifici interseca.",
    },
    "se4g-compare": {
      title: "Confrontare due layer",
      summary: "Un divisore scorre su una mappa. I due lati mostrano lo stesso luogo alla stessa scala; cambia solo il layer visibile.",
    },
    "se4g-indicator": {
      title: "Dalla mappa all’indicatore",
      summary: "Si seleziona un comune sulla mappa e lo si collega alle righe dei suoi indicatori. La riga «Edifici» e gli edifici sulla mappa vengono evidenziati insieme.",
    },
    "landslide-profile": {
      title: "Leggere un profilo del terreno",
      summary: "Un punto si sposta lungo una linea su una mappa a curve di livello, e sotto si traccia il profilo della sua quota.",
    },
    "landslide-layers": {
      title: "Allineare i layer di input",
      summary: "Terreno, pendenza e uso del suolo sono layer distinti della stessa area. Sovrapposti a registro, alimentano una superficie di suscettibilità illustrativa.",
    },
    "landslide-exposure": {
      title: "Dalla suscettibilità all’esposizione",
      summary: "Sulla stessa area si sovrappone una zona suscettibile, poi gli insediamenti. Tre insediamenti ricadono nella zona.",
    },
    "landsat-ndvi": {
      title: "Due bande, un indice",
      summary: "Le griglie del rosso e del vicino infrarosso, sulle stesse celle, si combinano nell’NDVI una cella alla volta.",
    },
    "layeralterator-mask": {
      title: "Modificare dentro un poligono",
      summary: "Un poligono seleziona alcune celle di un layer raster. Le celle selezionate cambiano; ogni cella esterna mantiene il suo valore.",
    },
    "poliyoga-reflow": {
      title: "Una pagina, tre larghezze",
      summary: "Una pagina con tre schede dei corsi si restringe da una finestra desktop alla larghezza di un telefono. Le stesse schede vanno a capo e poi si impilano, e la navigazione diventa un menu.",
    },
    "classifier-sort": {
      title: "Due classi",
      summary: "Quattro disegni di esempio attraversano il simbolo di un classificatore e si dispongono in due gruppi: auto e non auto.",
    },
  },
};
