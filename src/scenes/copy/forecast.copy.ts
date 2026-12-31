import type { Locale } from "../../sections/Hero/hero.types";
import type { LocalizedSceneCopy } from "../scene.types";

// The three FORECAST-sites examples share one drawn dashboard, and so the words on it.

export type DashboardLabel =
  | "product" | "metric" | "year" | "dataSet" | "setA" | "setBoth"
  | "ammonia" | "methanol" | "hvc" | "demand" | "cost" | "investment"
  | "unitDemand" | "unitCost" | "unitInvestment" | "allPlants" | "plant"
  | "valueA" | "valuePair" | "difference" | "against" | "noShare" | "notReported" | "notMade" | "noComparison" | "zero" | "total" | "totalAll"
  | "keyA" | "keyB" | "keyMissing" | "keyZero" | "keySize" | "result" | "resultPair";

export const dashboardLabels: Readonly<Record<Locale, Readonly<Record<DashboardLabel, string>>>> = {
  en: {
    product: "Product", metric: "Quantity", year: "Year", dataSet: "Outputs", setA: "Data set A", setBoth: "B against A",
    ammonia: "Ammonia", methanol: "Methanol", hvc: "High-value chemicals", demand: "Annual energy demand", cost: "Production cost", investment: "Annual investment",
    unitDemand: "TWh", unitCost: "€/t", unitInvestment: "M€", allPlants: "All plants that make it", plant: "Plant",
    valueA: "{a} {unit}", valuePair: "A {a}, B {b} {unit}", difference: "{d} {unit}", against: "{p}% against A", noShare: "A is zero: no percentage",
    notReported: "No value reported", notMade: "Does not make this product", noComparison: "B has no value: nothing to compare", zero: "reported as zero",
    total: "{n} of {m} plants reported", totalAll: "all {m} plants reported",
    keyA: "Data set A", keyB: "Data set B", keyMissing: "No value reported", keyZero: "Reported as zero", keySize: "Larger circle, larger value",
    result: "{plant}, {product}, {year}: {metric} {value}.", resultPair: "{plant}, {product}, {year}: {metric} {value}. Difference {difference}, {share}.",
  },
  de: {
    product: "Produkt", metric: "Größe", year: "Jahr", dataSet: "Ergebnisse", setA: "Datensatz A", setBoth: "B gegen A",
    ammonia: "Ammoniak", methanol: "Methanol", hvc: "Hochwertige Chemikalien", demand: "Jährlicher Energiebedarf", cost: "Produktionskosten", investment: "Jährliche Investitionen",
    unitDemand: "TWh", unitCost: "€/t", unitInvestment: "Mio. €", allPlants: "Alle Werke mit diesem Produkt", plant: "Werk",
    valueA: "{a} {unit}", valuePair: "A {a}, B {b} {unit}", difference: "{d} {unit}", against: "{p} % gegenüber A", noShare: "A ist null: kein Prozentwert",
    notReported: "Kein Wert gemeldet", notMade: "Stellt dieses Produkt nicht her", noComparison: "B hat keinen Wert: kein Vergleich", zero: "als null gemeldet",
    total: "{n} von {m} Werken gemeldet", totalAll: "alle {m} Werke gemeldet",
    keyA: "Datensatz A", keyB: "Datensatz B", keyMissing: "Kein Wert gemeldet", keyZero: "Als null gemeldet", keySize: "Größerer Kreis, größerer Wert",
    result: "{plant}, {product}, {year}: {metric} {value}.", resultPair: "{plant}, {product}, {year}: {metric} {value}. Differenz {difference}, {share}.",
  },
  it: {
    product: "Prodotto", metric: "Grandezza", year: "Anno", dataSet: "Risultati", setA: "Insieme A", setBoth: "B rispetto ad A",
    ammonia: "Ammoniaca", methanol: "Metanolo", hvc: "Prodotti chimici (HVC)", demand: "Domanda annua di energia", cost: "Costo di produzione", investment: "Investimenti annui",
    unitDemand: "TWh", unitCost: "€/t", unitInvestment: "mln €", allPlants: "Tutti gli impianti del prodotto", plant: "Impianto",
    valueA: "{a} {unit}", valuePair: "A {a}, B {b} {unit}", difference: "{d} {unit}", against: "{p}% rispetto ad A", noShare: "A è zero: nessuna percentuale",
    notReported: "Nessun valore fornito", notMade: "Non produce questo prodotto", noComparison: "B non ha un valore: nessun confronto", zero: "fornito come zero",
    total: "{n} impianti su {m} con un valore", totalAll: "tutti e {m} gli impianti con un valore",
    keyA: "Insieme A", keyB: "Insieme B", keyMissing: "Nessun valore fornito", keyZero: "Fornito come zero", keySize: "Cerchio più grande, valore più alto",
    result: "{plant}, {product}, {year}: {metric} {value}.", resultPair: "{plant}, {product}, {year}: {metric} {value}. Differenza {difference}, {share}.",
  },
};

const note: Readonly<Record<Locale, string>> = {
  en: "An independent demonstration. Its plants, map, values, controls and calculations were invented for this portfolio: they are not results of FORECAST-sites or of KIT, and not a copy of the original screens. The FORECAST-sites model is by Fraunhofer ISI.",
  de: "Eine unabhängige Demonstration. Werke, Karte, Werte, Bedienelemente und Berechnungen sind für dieses Portfolio erfunden: Es sind keine Ergebnisse von FORECAST-sites oder des KIT und keine Kopie der ursprünglichen Ansichten. Das Modell FORECAST-sites stammt vom Fraunhofer ISI.",
  it: "Una dimostrazione indipendente. Impianti, mappa, valori, comandi e calcoli sono inventati per questo portfolio: non sono risultati di FORECAST-sites o del KIT, né una copia delle schermate originali. Il modello FORECAST-sites è del Fraunhofer ISI.",
};

export const linkedCopy: LocalizedSceneCopy = {
  en: {
    stops: [
      { name: "A populated view", text: "One product, one quantity, one year. The map shows five invented plants, and the chart the series of the plant that is selected." },
      { name: "Select a plant", text: "Another plant is chosen on the map. Its outline, its name, the line in the chart and the value change together, because all four read the same selection." },
      { name: "Move the year", text: "The year moves along the series to 2035. Plant and quantity stay as they were; the marker and the value follow." },
      { name: "Read a second data set", text: "Two invented data sets are read side by side: 3.0 TWh in B against 2.4 TWh in A, a difference of 0.6 TWh or 25%." },
    ],
    note: note.en, labels: {},
  },
  de: {
    stops: [
      { name: "Eine gefüllte Ansicht", text: "Ein Produkt, eine Größe, ein Jahr. Die Karte zeigt fünf erfundene Werke, das Diagramm die Reihe des ausgewählten Werks." },
      { name: "Ein Werk auswählen", text: "Auf der Karte wird ein anderes Werk gewählt. Umriss, Name, Linie im Diagramm und Wert ändern sich gemeinsam, weil alle vier dieselbe Auswahl lesen." },
      { name: "Das Jahr verschieben", text: "Das Jahr wandert entlang der Reihe bis 2035. Werk und Größe bleiben gleich; Markierung und Wert folgen." },
      { name: "Einen zweiten Datensatz lesen", text: "Zwei erfundene Datensätze werden nebeneinander gelesen: 3,0 TWh in B gegenüber 2,4 TWh in A, eine Differenz von 0,6 TWh oder 25 %." },
    ],
    note: note.de, labels: {},
  },
  it: {
    stops: [
      { name: "Una vista con dati", text: "Un prodotto, una grandezza, un anno. La mappa mostra cinque impianti inventati e il grafico la serie dell’impianto selezionato." },
      { name: "Selezionare un impianto", text: "Sulla mappa si sceglie un altro impianto. Il contorno, il nome, la linea nel grafico e il valore cambiano insieme, perché tutti e quattro leggono la stessa selezione." },
      { name: "Spostare l’anno", text: "L’anno scorre lungo la serie fino al 2035. Impianto e grandezza restano gli stessi; il segno e il valore lo seguono." },
      { name: "Leggere un secondo insieme", text: "Due insiemi di dati inventati si leggono uno accanto all’altro: 3,0 TWh in B contro 2,4 TWh in A, una differenza di 0,6 TWh, cioè il 25%." },
    ],
    note: note.it, labels: {},
  },
};

export const inspectCopy: LocalizedSceneCopy = {
  en: {
    stops: [
      { name: "One series", text: "Methanol at one plant, from 2025 to 2045. The marker stands on the first year." },
      { name: "A missing value", text: "For 2030 this plant has no value. The line breaks there and the dashboard says so, instead of drawing across the gap or keeping the last number." },
      { name: "A true zero", text: "Another plant in the same year: its value was reported, and it is zero. The marker stands on the base line, and nothing is missing." },
      { name: "A total with its scope", text: "The sum over the plants that make methanol. In 2030 only two of three reported, so the total says how many it covers. It is not the value of any one plant." },
    ],
    note: note.en, labels: {},
  },
  de: {
    stops: [
      { name: "Eine Reihe", text: "Methanol in einem Werk, von 2025 bis 2045. Die Markierung steht auf dem ersten Jahr." },
      { name: "Ein fehlender Wert", text: "Für 2030 hat dieses Werk keinen Wert. Die Linie bricht dort ab und das Dashboard sagt es, statt über die Lücke zu zeichnen oder die letzte Zahl stehen zu lassen." },
      { name: "Eine echte Null", text: "Ein anderes Werk im selben Jahr: Sein Wert wurde gemeldet, und er ist null. Die Markierung steht auf der Grundlinie, und es fehlt nichts." },
      { name: "Eine Summe mit Geltungsbereich", text: "Die Summe über die Werke, die Methanol herstellen. 2030 haben nur zwei von drei gemeldet; die Summe sagt deshalb, wie viele sie umfasst. Sie ist nicht der Wert eines einzelnen Werks." },
    ],
    note: note.de, labels: {},
  },
  it: {
    stops: [
      { name: "Una serie", text: "Metanolo in un impianto, dal 2025 al 2045. Il segno è sul primo anno." },
      { name: "Un valore mancante", text: "Per il 2030 questo impianto non ha un valore. La linea lì si interrompe e la dashboard lo dice, invece di disegnare sopra la lacuna o di tenere l’ultimo numero." },
      { name: "Un vero zero", text: "Un altro impianto nello stesso anno: il suo valore è stato fornito, ed è zero. Il segno sta sulla linea di base e non manca nulla." },
      { name: "Un totale con il suo ambito", text: "La somma degli impianti che producono metanolo. Nel 2030 solo due su tre hanno fornito un valore, quindi il totale dice quanti ne comprende. Non è il valore di un singolo impianto." },
    ],
    note: note.it, labels: {},
  },
};

export const compareMetricsCopy: LocalizedSceneCopy = {
  en: {
    stops: [
      { name: "Energy demand", text: "Data set B against A for one plant and one year: 0.6 TWh more, which is 25%." },
      { name: "Production cost", text: "The same plant and year in another quantity. Name, unit and scale change together: 589 against 620 €/t is 31 €/t less, or 5%." },
      { name: "A baseline of zero", text: "Investment is zero in A and 45 M€ in B. The difference is 45 M€. A percentage change from zero is undefined, so none is shown." },
      { name: "Nothing to compare", text: "Here B has no value for the year. The dashboard shows A and says that there is no comparison, instead of a difference that nobody computed." },
    ],
    note: note.en, labels: {},
  },
  de: {
    stops: [
      { name: "Energiebedarf", text: "Datensatz B gegenüber A für ein Werk und ein Jahr: 0,6 TWh mehr, das sind 25 %." },
      { name: "Produktionskosten", text: "Dasselbe Werk und Jahr in einer anderen Größe. Name, Einheit und Skala wechseln gemeinsam: 589 gegenüber 620 €/t sind 31 €/t oder 5 % weniger." },
      { name: "Ausgangswert null", text: "Die Investitionen sind in A null und in B 45 Mio. €. Die Differenz beträgt 45 Mio. €. Eine prozentuale Änderung gegenüber null ist nicht definiert, deshalb steht dort keine." },
      { name: "Nichts zu vergleichen", text: "Hier hat B für das Jahr keinen Wert. Das Dashboard zeigt A und sagt, dass es keinen Vergleich gibt, statt einer Differenz, die niemand berechnet hat." },
    ],
    note: note.de, labels: {},
  },
  it: {
    stops: [
      { name: "Domanda di energia", text: "L’insieme B rispetto ad A per un impianto e un anno: 0,6 TWh in più, cioè il 25%." },
      { name: "Costo di produzione", text: "Lo stesso impianto e lo stesso anno in un’altra grandezza. Nome, unità e scala cambiano insieme: 589 contro 620 €/t sono 31 €/t in meno, cioè il 5%." },
      { name: "Un valore di partenza zero", text: "Gli investimenti sono zero in A e 45 mln € in B. La differenza è di 45 mln €. Una variazione percentuale rispetto a zero non è definita, quindi non viene mostrata." },
      { name: "Nulla da confrontare", text: "Qui B non ha un valore per l’anno. La dashboard mostra A e dice che non c’è confronto, invece di una differenza che nessuno ha calcolato." },
    ],
    note: note.it, labels: {},
  },
};
