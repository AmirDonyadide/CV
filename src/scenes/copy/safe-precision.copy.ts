import type { LocalizedSceneCopy } from "../scene.types";

type Label =
  | "record" | "requests" | "candidates" | "points" | "building" | "street" | "undecided" | "empty" | "unsearched"
  | "point" | "streetOnly" | "withheld" | "noAnswer" | "noRequest" | "cell" | "cells" | "noCell" | "nothing" | "choose" | "result";

/** `{cell}` is the grid cell of the point, `{n}` the cells the street runs through, and `{all}` the cells of the drawing. */
export const precisionCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "A confirmed building", text: "A second source confirms this building, so the example shows a point. The local grid says where: cell {cell}, one of {all}." },
      { name: "A confirmed street", text: "Here the evidence ends at the street, which runs through {n} of the {all} cells. A point in one of them would claim more than is known, so there is none." },
      { name: "A withheld point", text: "Three buildings are possible and no second source tells them apart. All three stay on the map, and no point is given." },
      { name: "No candidate at all", text: "One request came back without an answer. One record had no address, so no request was planned. Neither is the same as three undecided candidates." },
    ],
    note: "An independent example with invented records, an invented map and a grid of its own. Its rule is simple: a point needs a building and a second source.",
    labels: {
      record: "Record", requests: "Requests", candidates: "Candidates", points: "Points",
      building: "Building", street: "Street", undecided: "Undecided", empty: "No answer", unsearched: "Address missing",
      point: "point shown", streetOnly: "street level", withheld: "point withheld", noAnswer: "answer was empty", noRequest: "no request planned",
      cell: "Point in cell {cell}, 1 of {all}", cells: "Street in {n} of {all} cells, no point", noCell: "3 candidates, no point", nothing: "Nothing to place on the map",
      choose: "Show record", result: "{name}: {outcome}. Requests {requests}, candidates {candidates}, points {points}. {place}.",
    },
  },
  de: {
    stops: [
      { name: "Ein bestätigtes Gebäude", text: "Eine zweite Quelle bestätigt dieses Gebäude, deshalb zeigt das Beispiel einen Punkt. Das lokale Raster sagt, wo: Zelle {cell}, eine von {all}." },
      { name: "Eine bestätigte Straße", text: "Hier enden die Belege bei der Straße, die durch {n} der {all} Zellen verläuft. Ein Punkt in einer davon würde mehr behaupten, als bekannt ist, deshalb gibt es keinen." },
      { name: "Ein zurückgehaltener Punkt", text: "Drei Gebäude sind möglich, und keine zweite Quelle unterscheidet sie. Alle drei bleiben auf der Karte, und es gibt keinen Punkt." },
      { name: "Gar kein Kandidat", text: "Eine Anfrage kam ohne Antwort zurück. Einem Datensatz fehlte die Adresse, deshalb wurde keine Anfrage geplant. Beides ist etwas anderes als drei unentschiedene Kandidaten." },
    ],
    note: "Ein unabhängiges Beispiel mit erfundenen Datensätzen, einer erfundenen Karte und einem eigenen Raster. Seine Regel ist einfach: Ein Punkt braucht ein Gebäude und eine zweite Quelle.",
    labels: {
      record: "Datensatz", requests: "Anfragen", candidates: "Kandidaten", points: "Punkte",
      building: "Gebäude", street: "Straße", undecided: "Unentschieden", empty: "Keine Antwort", unsearched: "Adresse fehlt",
      point: "Punkt gezeigt", streetOnly: "Straßenebene", withheld: "Punkt zurückgehalten", noAnswer: "Antwort war leer", noRequest: "keine Anfrage geplant",
      cell: "Punkt in Zelle {cell}, 1 von {all}", cells: "Straße in {n} von {all} Zellen, kein Punkt", noCell: "3 Kandidaten, kein Punkt", nothing: "Nichts, was auf die Karte gehört",
      choose: "Datensatz zeigen", result: "{name}: {outcome}. Anfragen {requests}, Kandidaten {candidates}, Punkte {points}. {place}.",
    },
  },
  it: {
    stops: [
      { name: "Un edificio confermato", text: "Una seconda fonte conferma questo edificio, quindi l’esempio mostra un punto. La griglia locale dice dove: cella {cell}, una su {all}." },
      { name: "Una via confermata", text: "Qui le prove si fermano alla via, che attraversa {n} delle {all} celle. Un punto in una di esse affermerebbe più di quanto si sa, perciò non c’è." },
      { name: "Un punto trattenuto", text: "Tre edifici sono possibili e nessuna seconda fonte li distingue. Tutti e tre restano sulla mappa, e non viene dato alcun punto." },
      { name: "Nessun candidato", text: "Una richiesta è tornata senza risposta. A un record mancava l’indirizzo, quindi non è stata pianificata alcuna richiesta. Nessuno dei due casi equivale a tre candidati indecisi." },
    ],
    note: "Un esempio indipendente con record inventati, una mappa inventata e una griglia propria. La sua regola è semplice: un punto richiede un edificio e una seconda fonte.",
    labels: {
      record: "Record", requests: "Richieste", candidates: "Candidati", points: "Punti",
      building: "Edificio", street: "Via", undecided: "Indeciso", empty: "Nessuna risposta", unsearched: "Indirizzo mancante",
      point: "punto mostrato", streetOnly: "livello di via", withheld: "punto trattenuto", noAnswer: "risposta vuota", noRequest: "nessuna richiesta",
      cell: "Punto nella cella {cell}, 1 su {all}", cells: "Via in {n} celle su {all}, nessun punto", noCell: "3 candidati, nessun punto", nothing: "Nulla da collocare sulla mappa",
      choose: "Mostra il record", result: "{name}: {outcome}. Richieste {requests}, candidati {candidates}, punti {points}. {place}.",
    },
  },
};
