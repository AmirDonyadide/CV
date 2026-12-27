import type { LocalizedSceneCopy } from "../scene.types";

type Label =
  | "placeholder" | "prompt" | "operation"
  | "keyOutline" | "keyOffset" | "keySimplified" | "keyPrevious"
  | "countBefore" | "countAfter";

export const simplifyCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "Detailed boundary", text: "One building, drawn with six small offsets along its walls and one large recess." },
      { name: "Read the prompt", text: "The written prompt asks for a simpler outline. The geometry is still the detailed one." },
      { name: "Identify small offsets", text: "The operation is simplification. Its targets are the corners that stand a short way off a wall; the large recess is not one of them." },
      { name: "Retain the main shape", text: "Each small offset has collapsed onto its wall. Shape, orientation and the large recess are the same; the earlier outline stays dashed for comparison." },
    ],
    note: "Geometry and prompt were drawn for this page, and the offsets were chosen by hand. The example shows what simplification does to an outline; it is not output of the thesis pipeline.",
    labels: {
      placeholder: "Prompt for the map",
      prompt: "Simplify the building outline.",
      operation: "Simplify · outline",
      keyOutline: "Outline",
      keyOffset: "Small offset",
      keySimplified: "Simplified",
      keyPrevious: "Before",
      countBefore: "30 corners",
      countAfter: "6 corners",
    },
  },
  de: {
    stops: [
      { name: "Detaillierter Umriss", text: "Ein Gebäude, gezeichnet mit sechs kleinen Versätzen an seinen Wänden und einem großen Rücksprung." },
      { name: "Prompt lesen", text: "Der geschriebene Prompt verlangt einen einfacheren Umriss. Die Geometrie ist noch die detaillierte." },
      { name: "Kleine Versätze erkennen", text: "Die Operation ist Vereinfachen. Ihre Ziele sind die Ecken, die nur wenig von einer Wand abstehen; der große Rücksprung gehört nicht dazu." },
      { name: "Hauptform behalten", text: "Jeder kleine Versatz ist in seiner Wand aufgegangen. Form, Ausrichtung und der große Rücksprung sind unverändert; der frühere Umriss bleibt zum Vergleich gestrichelt." },
    ],
    note: "Geometrie und Prompt wurden für diese Seite gezeichnet, die Versätze von Hand gewählt. Das Beispiel zeigt, was Vereinfachen mit einem Umriss macht; es ist kein Ergebnis der Pipeline der Masterarbeit.",
    labels: {
      placeholder: "Prompt zur Karte",
      prompt: "Vereinfache den Gebäudeumriss.",
      operation: "Vereinfachen · Umriss",
      keyOutline: "Umriss",
      keyOffset: "Kleiner Versatz",
      keySimplified: "Vereinfacht",
      keyPrevious: "Vorher",
      countBefore: "30 Ecken",
      countAfter: "6 Ecken",
    },
  },
  it: {
    stops: [
      { name: "Contorno dettagliato", text: "Un edificio disegnato con sei piccoli scostamenti lungo i muri e una rientranza ampia." },
      { name: "Leggere il prompt", text: "Il prompt scritto chiede un contorno più semplice. La geometria è ancora quella dettagliata." },
      { name: "Individuare i piccoli scostamenti", text: "L’operazione è la semplificazione. I suoi bersagli sono i vertici che sporgono di poco da un muro; la rientranza ampia non è tra questi." },
      { name: "Conservare la forma principale", text: "Ogni piccolo scostamento si è allineato al proprio muro. Forma, orientamento e rientranza ampia sono gli stessi; il contorno precedente resta tratteggiato per confronto." },
    ],
    note: "Geometria e prompt sono stati disegnati per questa pagina e gli scostamenti sono stati scelti a mano. L’esempio mostra che cosa fa la semplificazione a un contorno; non è un output della pipeline della tesi.",
    labels: {
      placeholder: "Prompt per la mappa",
      prompt: "Semplifica il contorno dell’edificio.",
      operation: "Semplificazione · contorno",
      keyOutline: "Contorno",
      keyOffset: "Piccolo scostamento",
      keySimplified: "Semplificato",
      keyPrevious: "Prima",
      countBefore: "30 vertici",
      countAfter: "6 vertici",
    },
  },
};
