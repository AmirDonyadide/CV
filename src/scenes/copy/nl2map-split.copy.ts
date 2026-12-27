import type { Locale } from "../../sections/Hero/hero.types";

/**
 * Text of the before-and-after figure. `{name}` placeholders are filled with
 * counts read from the figure's geometry (`splitCounts`) and with the
 * divider's position.
 */
export interface SplitCopy {
  title: string;
  /** What the figure shows, in words: read out as its description. */
  summary: string;
  /** Names of the two sides, on the drawing. */
  original: string;
  generalized: string;
  /** Readouts under the drawing. */
  footprints: string;
  corners: string;
  keyChanged: string;
  keyRemoved: string;
  /** Accessible name of the divider, and its position in words. */
  sliderLabel: string;
  sliderValue: string;
  /** Buttons that take the divider to either end. */
  showOriginal: string;
  showGeneralized: string;
  /** What in the figure is invented. */
  note: string;
}

export const splitCopy: Readonly<Record<Locale, SplitCopy>> = {
  en: {
    title: "Before and after",
    summary: "One invented group of buildings with {footprintsBefore} footprints, drawn twice: in its original form, and after {removed} small outbuildings are removed, {simplified} outlines are simplified and {merged} pairs are merged, leaving {footprintsAfter} footprints and {cornersAfter} of {cornersBefore} corners. A divider splits the drawing between the two.",
    original: "Original",
    generalized: "Generalized",
    footprints: "{footprintsBefore} → {footprintsAfter} footprints",
    corners: "{cornersBefore} → {cornersAfter} corners",
    keyChanged: "Simplified or merged",
    keyRemoved: "Removed",
    sliderLabel: "Position of the divider between the original and the generalized map",
    sliderValue: "Original {original}%, generalized {generalized}%",
    showOriginal: "Show original",
    showGeneralized: "Show generalized map",
    note: "Invented buildings, changed by hand in the three ways the examples on this page show one at a time. The drawing is not a map from the study and not output of the thesis pipeline.",
  },
  de: {
    title: "Vorher und nachher",
    summary: "Eine erfundene Häusergruppe mit {footprintsBefore} Grundrissen, zweimal gezeichnet: einmal im Original und einmal, nachdem {removed} kleine Nebengebäude entfernt, {simplified} Umrisse vereinfacht und {merged} Paare zusammengeführt wurden. Es bleiben {footprintsAfter} Grundrisse und {cornersAfter} von {cornersBefore} Ecken. Eine Trennlinie teilt die Zeichnung zwischen beiden Fassungen auf.",
    original: "Original",
    generalized: "Generalisiert",
    footprints: "{footprintsBefore} → {footprintsAfter} Grundrisse",
    corners: "{cornersBefore} → {cornersAfter} Ecken",
    keyChanged: "Vereinfacht oder zusammengeführt",
    keyRemoved: "Entfernt",
    sliderLabel: "Position der Trennlinie zwischen Originalkarte und generalisierter Karte",
    sliderValue: "Original {original} %, generalisiert {generalized} %",
    showOriginal: "Original zeigen",
    showGeneralized: "Generalisierte Karte zeigen",
    note: "Erfundene Gebäude, von Hand auf die drei Arten verändert, die die Beispiele auf dieser Seite einzeln zeigen. Die Zeichnung ist keine Karte aus der Studie und kein Ergebnis der Pipeline der Masterarbeit.",
  },
  it: {
    title: "Prima e dopo",
    summary: "Un gruppo di edifici inventato con {footprintsBefore} impronte, disegnato due volte: nella versione originale e dopo che {removed} piccoli edifici accessori sono stati rimossi, {simplified} contorni semplificati e {merged} coppie fuse. Restano {footprintsAfter} impronte e {cornersAfter} vertici su {cornersBefore}. Un divisore separa le due versioni del disegno.",
    original: "Originale",
    generalized: "Generalizzata",
    footprints: "{footprintsBefore} → {footprintsAfter} impronte",
    corners: "{cornersBefore} → {cornersAfter} vertici",
    keyChanged: "Semplificata o fusa",
    keyRemoved: "Rimossa",
    sliderLabel: "Posizione del divisore tra la mappa originale e quella generalizzata",
    sliderValue: "Originale {original}%, generalizzata {generalized}%",
    showOriginal: "Mostra l’originale",
    showGeneralized: "Mostra la mappa generalizzata",
    note: "Edifici inventati, modificati a mano nei tre modi che gli esempi di questa pagina mostrano uno alla volta. Il disegno non è una mappa dello studio né un output della pipeline della tesi.",
  },
};

/** A text of the figure with its `{name}` placeholders replaced. An unknown name is left as it is. */
export const fillSplitText = (text: string, values: Readonly<Record<string, string | number>>) =>
  text.replace(/\{(\w+)\}/g, (match, name: string) => (name in values ? String(values[name]) : match));
