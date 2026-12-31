import { cleanText } from "./address.data.ts";

// Several records of one invented address, their search forms, and the requests that are planned for them. The rule
// of this demonstration: two forms share a request if their text and their postcode are both the same. Every record
// keeps its way to its requests, and back.

export interface SourceRow { id: string; spellings: readonly string[]; postcode: string }

/** Five invented records. The last one lies in the other town of the first example. */
export const sourceRows: readonly SourceRow[] = [
  { id: "A", spellings: ["Varnel Lane 12", "Varnél Lane 12"], postcode: "00417" },
  { id: "B", spellings: [" varnel lane  12"], postcode: "00417" },
  { id: "C", spellings: ["Varnél Lane 12"], postcode: "00417" },
  { id: "D", spellings: ["VARNEL LANE 12"], postcode: "00417" },
  { id: "E", spellings: ["Varnel Lane 12"], postcode: "00352" },
];

/** The text without the marks on its letters. */
export const withoutAccents = (text: string) => text.normalize("NFD").replace(/\p{Mn}/gu, "");

export interface SearchForm { id: string; row: string; text: string; postcode: string }

/** The forms a record is searched by: every spelling it has, in small letters, and the same without accents. None comes twice. */
export function searchForms({ id: row, spellings, postcode }: SourceRow): SearchForm[] {
  const written = spellings.map((spelling) => cleanText(spelling).toLowerCase());
  return [...new Set([...written, ...written.map(withoutAccents)])].map((text, index) => ({ id: `${row}${index + 1}`, row, text, postcode }));
}

export interface PlannedRequest { id: string; text: string; postcode: string; forms: string[]; rows: string[] }

/** The distinct requests behind a list of forms, in the order in which they first come up. */
export function planRequests(forms: readonly SearchForm[]): PlannedRequest[] {
  const planned = new Map<string, PlannedRequest>();
  for (const form of forms) {
    const key = JSON.stringify([form.text, form.postcode]);
    const request = planned.get(key) ?? { id: String(planned.size + 1), text: form.text, postcode: form.postcode, forms: [], rows: [] };
    request.forms.push(form.id);
    if (!request.rows.includes(form.row)) request.rows.push(form.row);
    planned.set(key, request);
  }
  return [...planned.values()];
}

export const forms: readonly SearchForm[] = sourceRows.flatMap(searchForms);
export const requests: readonly PlannedRequest[] = planRequests(forms);
/** The request that most records share: the one the example follows back. */
export const sharedRequest = requests.reduce((most, request) => (request.rows.length > most.rows.length ? request : most));
/** The records that say the same with another postcode. */
export const apartRows = requests.filter(({ id, text }) => text === sharedRequest.text && id !== sharedRequest.id).flatMap(({ rows }) => rows);
