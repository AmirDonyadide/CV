import type { LocalizedSceneCopy } from "../scene.types";

type Label = "rows" | "forms" | "requests" | "request" | "serves" | "servesOne" | "choose" | "result";

/** `{rows}`, `{forms}` and `{requests}` are counted on the invented records, `{served}` on the request that most of them share, and `{apart}` names the record with another postcode. */
export const requestsCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "Source records", text: "{rows} invented records with the same street and number. Some are written with an accent, some without, one has both spellings, and one has another postcode." },
      { name: "Search forms", text: "Each record gets a form for every spelling it has, and one without accents if that is still missing: {forms} in all. Spaces and capitals no longer tell them apart." },
      { name: "Distinct requests", text: "Forms with the same text and the same postcode share a request: {requests} are left. Record {apart} has the same text and another postcode, so its request stays apart." },
      { name: "Back to the records", text: "One request serves {served} records, and an answer to it has to reach each of them. Every link back to a record is kept." },
    ],
    note: "An independent example with invented records. It compares two values only, text and postcode, and no request is sent.",
    labels: {
      rows: "Source records", forms: "Search forms", requests: "Planned requests", request: "Request {id}",
      serves: "serves {n} records", servesOne: "serves 1 record", choose: "Trace request", result: "Request {id}, {postcode}, {text}. Search forms: {formCount}. Records: {rowIds}.",
    },
  },
  de: {
    stops: [
      { name: "Quelldatensätze", text: "{rows} erfundene Datensätze mit derselben Straße und Hausnummer. Einige sind mit Akzent geschrieben, einige ohne, einer hat beide Schreibweisen, und einer hat eine andere Postleitzahl." },
      { name: "Suchformen", text: "Jeder Datensatz bekommt für jede seiner Schreibweisen eine Form und eine ohne Akzente, wenn diese noch fehlt: insgesamt {forms}. Leerzeichen und Großschreibung unterscheiden sie nicht mehr." },
      { name: "Verschiedene Anfragen", text: "Formen mit demselben Text und derselben Postleitzahl teilen sich eine Anfrage: Es bleiben {requests}. Datensatz {apart} hat denselben Text und eine andere Postleitzahl, deshalb bleibt seine Anfrage getrennt." },
      { name: "Zurück zu den Datensätzen", text: "Eine Anfrage dient {served} Datensätzen, und eine Antwort muss jeden davon erreichen. Jede Verknüpfung zurück zu einem Datensatz bleibt erhalten." },
    ],
    note: "Ein unabhängiges Beispiel mit erfundenen Datensätzen. Es vergleicht nur zwei Werte, Text und Postleitzahl, und es wird keine Anfrage gesendet.",
    labels: {
      rows: "Quelldatensätze", forms: "Suchformen", requests: "Geplante Anfragen", request: "Anfrage {id}",
      serves: "für {n} Datensätze", servesOne: "für 1 Datensatz", choose: "Anfrage verfolgen", result: "Anfrage {id}, {postcode}, {text}. Suchformen: {formCount}. Datensätze: {rowIds}.",
    },
  },
  it: {
    stops: [
      { name: "Record d’origine", text: "{rows} record inventati con la stessa via e lo stesso numero. Alcuni sono scritti con l’accento, altri senza, uno ha entrambe le grafie e uno ha un altro codice postale." },
      { name: "Forme di ricerca", text: "Ogni record riceve una forma per ogni sua grafia e una senza accenti, se ancora manca: {forms} in tutto. Spazi e maiuscole non le distinguono più." },
      { name: "Richieste distinte", text: "Le forme con lo stesso testo e lo stesso codice postale condividono una richiesta: ne restano {requests}. Il record {apart} ha lo stesso testo e un altro codice postale, quindi la sua richiesta resta separata." },
      { name: "Ritorno ai record", text: "Una richiesta serve {served} record, e una risposta deve raggiungerli tutti. Ogni collegamento che riporta a un record viene conservato." },
    ],
    note: "Un esempio indipendente con record inventati. Confronta solo due valori, testo e codice postale, e nessuna richiesta viene inviata.",
    labels: {
      rows: "Record d’origine", forms: "Forme di ricerca", requests: "Richieste pianificate", request: "Richiesta {id}",
      serves: "serve {n} record", servesOne: "serve 1 record", choose: "Segui la richiesta", result: "Richiesta {id}, {postcode}, {text}. Forme di ricerca: {formCount}. Record: {rowIds}.",
    },
  },
};
