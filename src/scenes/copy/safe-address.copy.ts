import type { LocalizedSceneCopy } from "../scene.types";

type Label =
  | "source" | "address" | "empty" | "road" | "number" | "unit" | "postcode" | "town" | "notGiven" | "townFound"
  | "spaces" | "filled" | "asFound" | "ranked" | "matchRow" | "conflictRow" | "missingRow" | "noCandidates" | "tally"
  | "streetOnly" | "buildingFound" | "unitOpen" | "choose" | "result" | "match" | "conflict" | "missing";

/**
 * Every number and name in here comes from the invented record and its candidates: `{spaces}` are the dots of the raw
 * text, `{chosen}` the candidate decided on, `{rival}` the one that contradicts the record, `{street}` the one without
 * a building, and `{match}`, `{conflict}` and `{missing}` the fields of the candidate that is looked at.
 */
export const addressCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "Inspect the source", text: "An invented address with stray spaces, a postcode that begins with zeros, and no town. Each dot marks a space too many." },
      { name: "Clean and split", text: "{spaces} spaces go, and no other character changes. The text is read into fields: {filled} of {fields} are filled. The postcode keeps its zeros, and the town stays empty." },
      { name: "Compare candidates", text: "Candidates {rival} and {chosen} have the same street and number, in two towns. The postcode tells them apart: {rivalPostcode} is not {postcode}. Candidate {street} is a street without a building." },
      { name: "Find the building", text: "Candidate {chosen} agrees in {agreeing} of {compared} fields and conflicts in none, so the address lies in {town}. The building lists no units: unit {unit} stays unresolved." },
    ],
    note: "An independent example made for this portfolio. The address, the towns and the candidates are invented. The rule is simple: fewest conflicts first, then most fields that agree.",
    labels: {
      source: "Source, kept as it is", address: "Address", empty: "(empty)",
      road: "Street", number: "Number", unit: "Unit", postcode: "Postcode", town: "Town", notGiven: "not given", townFound: "found: {town}",
      spaces: "{spaces} spaces removed", filled: "{filled} of {fields} fields filled", asFound: "As found", ranked: "Best match first",
      matchRow: "Agree", conflictRow: "Conflict", missingRow: "Missing",
      noCandidates: "No candidate yet", tally: "Agree {match}, conflict {conflict}, missing {missing}", streetOnly: "Street only, no building",
      buildingFound: "Building found", unitOpen: "Unit {unit} unresolved",
      choose: "Look at candidate", result: "Candidate {n}, {place}. {verdicts}.", match: "agrees", conflict: "conflicts", missing: "missing",
    },
  },
  de: {
    stops: [
      { name: "Quelle ansehen", text: "Eine erfundene Adresse mit überzähligen Leerzeichen, einer Postleitzahl, die mit Nullen beginnt, und ohne Ort. Jeder Punkt markiert ein Leerzeichen zu viel." },
      { name: "Bereinigen und zerlegen", text: "{spaces} Leerzeichen fallen weg, sonst ändert sich kein Zeichen. Aus dem Text werden Felder: {filled} von {fields} sind gefüllt. Die Postleitzahl behält ihre Nullen, und der Ort bleibt leer." },
      { name: "Kandidaten vergleichen", text: "Die Kandidaten {rival} und {chosen} haben dieselbe Straße und Hausnummer, in zwei Orten. Die Postleitzahl unterscheidet sie: {rivalPostcode} ist nicht {postcode}. Kandidat {street} ist eine Straße ohne Gebäude." },
      { name: "Das Gebäude finden", text: "Kandidat {chosen} stimmt in {agreeing} von {compared} Feldern überein und widerspricht in keinem, also liegt die Adresse in {town}. Das Gebäude nennt keine Einheiten: Einheit {unit} bleibt offen." },
    ],
    note: "Ein unabhängiges Beispiel, für dieses Portfolio gemacht. Adresse, Orte und Kandidaten sind erfunden. Die Regel ist einfach: zuerst die wenigsten Widersprüche, dann die meisten übereinstimmenden Felder.",
    labels: {
      source: "Quelle, unverändert", address: "Adresse", empty: "(leer)",
      road: "Straße", number: "Hausnr.", unit: "Einheit", postcode: "PLZ", town: "Ort", notGiven: "ohne Angabe", townFound: "gefunden: {town}",
      spaces: "{spaces} Leerzeichen entfernt", filled: "{filled} von {fields} Feldern gefüllt", asFound: "Wie gefunden", ranked: "Bester zuerst",
      matchRow: "Stimmt überein", conflictRow: "Widerspricht", missingRow: "Fehlt",
      noCandidates: "Noch kein Kandidat", tally: "Übereinstimmung {match}, Widerspruch {conflict}, fehlt {missing}", streetOnly: "Nur Straße, kein Gebäude",
      buildingFound: "Gebäude gefunden", unitOpen: "Einheit {unit} bleibt offen",
      choose: "Kandidat ansehen", result: "Kandidat {n}, {place}. {verdicts}.", match: "stimmt überein", conflict: "widerspricht", missing: "fehlt",
    },
  },
  it: {
    stops: [
      { name: "Osservare la fonte", text: "Un indirizzo inventato con spazi superflui, un codice postale che inizia con degli zeri e nessuna località. Ogni punto segna uno spazio di troppo." },
      { name: "Ripulire e dividere", text: "{spaces} spazi spariscono, e nessun altro carattere cambia. Il testo diventa campi: {filled} su {fields} sono compilati. Il codice postale conserva i suoi zeri e la località resta vuota." },
      { name: "Confrontare i candidati", text: "I candidati {rival} e {chosen} hanno la stessa via e lo stesso numero, in due località. Li distingue il codice postale: {rivalPostcode} non è {postcode}. Il candidato {street} è una via senza edificio." },
      { name: "Trovare l’edificio", text: "Il candidato {chosen} concorda in {agreeing} campi su {compared} e non è in conflitto in nessuno, quindi l’indirizzo si trova a {town}. L’edificio non elenca unità: l’unità {unit} resta da individuare." },
    ],
    note: "Un esempio indipendente realizzato per questo portfolio. L’indirizzo, le località e i candidati sono inventati. La regola è semplice: prima chi ha meno conflitti, poi chi concorda nel maggior numero di campi.",
    labels: {
      source: "Fonte, conservata", address: "Indirizzo", empty: "(vuoto)",
      road: "Via", number: "Numero", unit: "Unità", postcode: "CAP", town: "Località", notGiven: "non indicata", townFound: "trovata: {town}",
      spaces: "{spaces} spazi rimossi", filled: "{filled} campi su {fields} compilati", asFound: "Come trovati", ranked: "Prima il migliore",
      matchRow: "Concorda", conflictRow: "In conflitto", missingRow: "Manca",
      noCandidates: "Ancora nessun candidato", tally: "Campi concordanti {match}, in conflitto {conflict}, mancanti {missing}", streetOnly: "Solo la via, nessun edificio",
      buildingFound: "Edificio trovato", unitOpen: "Unità {unit} da individuare",
      choose: "Esamina il candidato", result: "Candidato {n}, {place}. {verdicts}.", match: "concorda", conflict: "in conflitto", missing: "manca",
    },
  },
};
