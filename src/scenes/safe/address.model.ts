import type { XY } from "../../geometry/polygon.ts";
import { arriving, leaving, leg, round, span, type NodeFrame, type SceneModel } from "../progress.ts";
import { candidateIds, candidates, decision, fieldIds, ranking, verdictsOf, type CandidateId } from "./address.data.ts";

// The homepage example of SAFE. One record stays in view from its raw text to the building it leads to. The three
// candidates are columns beside its fields and outlines on one map, and change their order without changing
// their number.

/** The neighbourhood, 390 x 300 units: two towns that both have a street of the same name. */
export const NEIGHBOURHOOD = { width: 390, height: 300 } as const;
export const townBorder = "M262 -20L254 66L268 158L256 238L262 320";
/** The street in the town on the left. */
export const street = "M-10 204L92 192L178 172L236 164";
export const otherStreets = "M112 -20L104 192L122 320M206 -20L200 168L214 320M236 164L300 176M-10 262L118 268L212 262L300 270";
/** The street of the same name in the town on the right. */
export const otherTownStreet = "M296 320L304 176L322 92L340 -20";
export const houses = "M28 146H62V170H28ZM72 140H92V164H72ZM22 214H54V240H22ZM68 208H92V232H68ZM134 196H164V222H134ZM176 188H196V212H176ZM222 118H240V146H222ZM218 184H240V206H218ZM30 84H58V108H30ZM70 66H92V96H70ZM222 62H242V88H222ZM280 98H302V124H280ZM328 206H352V232H328ZM276 206H290V234H276ZM350 72H374V100H350Z";

interface Shape {
  /** The outline of the building, or the line of the street where the candidate is no more than that. */
  path: string;
  /** Walls between the units of a building. Nothing says which unit is which. */
  units?: string;
  /** Where the number of the candidate stands on the map. */
  badge: XY;
}
export const shapes: Readonly<Record<CandidateId, Shape>> = {
  "1": { path: "M330 128H374V176H330Z", badge: [352, 118] },
  "2": { path: street, badge: [48, 197] },
  "3": { path: "M120 96H190V126H176V156H120Z", units: "M144 96V156M168 96V126M144 126H176", badge: [155, 86] },
};
/** The two towns, by the candidate that lies in each. Names and postcodes are read from the candidates. */
export const townLabels: readonly { of: CandidateId; at: XY }[] = [{ of: "3", at: [64, 253] }, { of: "1", at: [334, 253] }];

const columnOf = (order: readonly CandidateId[], id: CandidateId) => order.indexOf(id);
/** How many columns each candidate moves when the best match comes first: to the left below zero. */
export const columnShift = Object.fromEntries(candidateIds.map((id) => [id, columnOf(ranking, id) - columnOf(candidateIds, id)])) as Record<CandidateId, number>;

const verdicts = Object.fromEntries(candidates.map((candidate) => [candidate.id, verdictsOf(candidate)]));

/** The candidate that is looked at: the one found first while they are compared, then the one that is decided on. */
export function lookedAt(progress: number): CandidateId | null {
  if (progress < 0.6) return null;
  return progress < 0.76 ? candidateIds[0] : decision.chosen?.id ?? null;
}

/**
 * Stops: the raw record, cleaned and split into fields, compared with three candidates, the building. With `byHand`
 * the drawing stands at the comparison and shows that candidate, whatever the progress is.
 */
export const addressModel = (byHand: CandidateId | null = null): SceneModel => (progress) => {
  const at = byHand === null ? progress : 2 / 3;
  const clean = leg(at, 0);
  const compare = leg(at, 1);
  const chosen = byHand ?? lookedAt(at);
  // The columns change places first, and what follows from the new order comes after.
  const reorder = span(at, 0.71, 0.82);
  const settle = decision.chosen ? span(at, 0.86, 0.94) : 0;
  const frame: Record<string, NodeFrame> = {
    extra: { opacity: 1 - clean },
    source: { "--lit": round(1 - 0.8 * clean) },
    spaces: { opacity: arriving(clean) * leaving(compare) },
    filled: { opacity: arriving(clean) },
    "as-found": { opacity: compare * leaving(reorder) },
    ranked: { opacity: arriving(reorder) },
    tallies: { opacity: compare },
    postcodes: { opacity: compare },
    idle: { opacity: leaving(compare) },
    // The captions take turns at once: half faded, two of them could not be read.
    decision: { opacity: settle >= 0.5 ? 1 : 0 },
    town: { opacity: settle },
    found: { opacity: settle },
    unresolved: { opacity: decision.unresolved.includes("unit") ? settle : 0 },
  };
  fieldIds.forEach((id, index) => {
    frame[`field-${id}`] = {
      opacity: span(at, 0.05 + index * 0.035, 0.13 + index * 0.035),
      "data-verdict": (chosen !== null && verdicts[chosen][id]) || "none",
    };
  });
  candidateIds.forEach((id, index) => {
    const looked = id === chosen;
    frame[`candidate-${id}`] = {
      opacity: span(at, 0.37 + index * 0.07, 0.44 + index * 0.07),
      "--shift": round(columnShift[id] * reorder),
      "data-chosen": looked ? "yes" : "no",
    };
    frame[`caption-${id}`] = { opacity: looked && settle < 0.5 ? 1 : 0 };
  });
  return frame;
};
