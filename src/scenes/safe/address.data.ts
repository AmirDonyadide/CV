// The invented address behind the SAFE examples, and the rules of this demonstration. The street, the towns and
// the candidates were made up for this portfolio. The puzzle: two towns have the same street and building number,
// and the record names no town. Everything the drawing says about it is worked out here.

/** One record as it was supplied. Every value is a string, the postcode too: its first digits are zeros. */
export const record = { address: ["  Varnel   Lane 12 ", "Unit  4"], postcode: " 00417", town: "" } as const;

/** Runs of white space become one space, and the ends are trimmed. No other character is touched. */
export const cleanText = (raw: string) => raw.replace(/\s+/gu, " ").trim();

/** A supplied value in pieces: its text, and the spaces that cleaning takes away. Without those pieces it is the clean value. */
export function pieces(raw: string): { text: string; extra: boolean; at: number }[] {
  return Array.from(raw.matchAll(/\s+|\S+/gu)).flatMap(({ 0: part, index: at }) => {
    if (part.trim() !== "") return [{ text: part, extra: false, at }];
    const kept = at === 0 || at + part.length === raw.length ? 0 : 1;
    return [
      ...(kept > 0 ? [{ text: " ", extra: false, at }] : []),
      ...(part.length > kept ? [{ text: part.slice(kept), extra: true, at: at + kept }] : []),
    ];
  });
}

/** The spaces that cleaning takes away. The drawing marks each of them with one dot. */
export const extraSpaces = [...record.address, record.postcode, record.town].flatMap(pieces)
  .reduce((sum, { text, extra }) => sum + (extra ? text.length : 0), 0);

export const fieldIds = ["road", "number", "unit", "postcode", "town"] as const;
export type FieldId = (typeof fieldIds)[number];

/** The last word of the first line is the building number, and that of the second line the unit. */
const splitLine = (line: string) => {
  const clean = cleanText(line);
  const end = clean.lastIndexOf(" ");
  return [clean.slice(0, end), clean.slice(end + 1)] as const;
};
const [road, number] = splitLine(record.address[0]);
const [, unit] = splitLine(record.address[1]);
/** The record as fields. One that was not supplied is null, and stays empty. */
export const fields: Readonly<Record<FieldId, string | null>> = {
  road, number, unit, postcode: cleanText(record.postcode) || null, town: cleanText(record.town) || null,
};
/** Only what the record gives can be compared with a candidate. */
export const comparedFields: readonly FieldId[] = fieldIds.filter((id) => fields[id] !== null);

export type CandidateId = "1" | "2" | "3";
export interface Candidate {
  id: CandidateId;
  /** What is known about it. Null where nothing is. */
  values: Readonly<Record<FieldId, string | null>>;
}

/** Three places that may be meant, as they were found: the numbers say nothing about which is right. */
export const candidates: readonly Candidate[] = [
  { id: "1", values: { road: "Varnel Lane", number: "12", unit: null, postcode: "00352", town: "Talvery" } },
  { id: "2", values: { road: "Varnel Lane", number: null, unit: null, postcode: "00417", town: "Brenholm" } },
  { id: "3", values: { road: "Varnel Lane", number: "12", unit: null, postcode: "00417", town: "Brenholm" } },
];
export const candidateIds = candidates.map((candidate) => candidate.id);
/** A candidate without a building number is a street and no building on it. */
export const levelOf = ({ values }: Candidate) => (values.number === null ? "street" : "building");

export type Verdict = "match" | "conflict" | "missing";
/** Two texts agree if they are the same, character by character. Where the candidate says nothing, the field is missing. */
export function compareValues(supplied: string, found: string | null): Verdict {
  if (found === null) return "missing";
  return supplied === found ? "match" : "conflict";
}

/** The verdict on every field that can be compared. */
export const verdictsOf = (candidate: Candidate): Readonly<Partial<Record<FieldId, Verdict>>> =>
  Object.fromEntries(comparedFields.map((id) => [id, compareValues(fields[id] as string, candidate.values[id])]));

export type Tally = Readonly<Record<Verdict, number>>;
export function tallyOf(candidate: Candidate): Tally {
  const verdicts = Object.values(verdictsOf(candidate));
  const count = (wanted: Verdict) => verdicts.filter((verdict) => verdict === wanted).length;
  return { match: count("match"), conflict: count("conflict"), missing: count("missing") };
}

/** Best match first: fewest conflicts, then most fields that agree, then the order in which they were found. */
export function rankCandidates(list: readonly Candidate[]): Candidate[] {
  const ranked = [...list];
  ranked.sort((a, b) => {
    const [first, second] = [tallyOf(a), tallyOf(b)];
    return first.conflict - second.conflict || second.match - first.match || candidateIds.indexOf(a.id) - candidateIds.indexOf(b.id);
  });
  return ranked;
}
export const ranking: readonly CandidateId[] = rankCandidates(candidates).map((candidate) => candidate.id);

export interface Decision {
  /** The best match, or null where even that one contradicts the record. */
  chosen: Candidate | null;
  /** What the record gives and the chosen candidate does not know. */
  unresolved: readonly FieldId[];
}
export function decide(list: readonly Candidate[]): Decision {
  const best = rankCandidates(list).at(0);
  if (!best || tallyOf(best).conflict > 0) return { chosen: null, unresolved: comparedFields };
  const verdicts = verdictsOf(best);
  return { chosen: best, unresolved: comparedFields.filter((id) => verdicts[id] === "missing") };
}
export const decision = decide(candidates);
