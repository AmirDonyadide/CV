import type { LocalizedSceneCopy } from "../scene.types";

type Label =
  | "placeholder" | "prompt" | "operation"
  | "keyFootprint" | "keyTarget" | "keyRemoved"
  | "countBefore" | "countAfter";

export const removeCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "Four footprints", text: "Three houses and one small detached garage. Each is a separate footprint." },
      { name: "Read the prompt", text: "The written prompt asks to remove garages. Nothing on the map has changed yet." },
      { name: "Mark the target", text: "The operation is removal, and its target is the garage marked for this example, beside the house it belongs to." },
      { name: "Apply the removal", text: "The garage is gone. The three houses have not moved or changed shape." },
    ],
    note: "Geometry and prompt were drawn for this page. The garage is marked by hand: the example does not infer what a building is used for from its size, and it does not show that the thesis pipeline was tested on this prompt.",
    labels: {
      placeholder: "Prompt for the map",
      prompt: "Remove the garages.",
      operation: "Remove · garage",
      keyFootprint: "Footprint",
      keyTarget: "Example garage",
      keyRemoved: "Removed",
      countBefore: "4 footprints",
      countAfter: "3 footprints",
    },
  },
  de: {
    stops: [
      { name: "Vier Grundrisse", text: "Drei Häuser und eine kleine freistehende Garage. Jedes Gebäude ist ein eigener Grundriss." },
      { name: "Prompt lesen", text: "Der geschriebene Prompt verlangt, Garagen zu entfernen. Auf der Karte hat sich noch nichts geändert." },
      { name: "Ziel markieren", text: "Die Operation ist Entfernen. Ihr Ziel ist die für dieses Beispiel markierte Garage neben dem Haus, zu dem sie gehört." },
      { name: "Entfernen anwenden", text: "Die Garage ist entfernt. Die drei Häuser haben weder Lage noch Form geändert." },
    ],
    note: "Geometrie und Prompt wurden für diese Seite gezeichnet. Die Garage ist von Hand markiert: Das Beispiel leitet die Nutzung eines Gebäudes nicht aus seiner Größe ab und belegt nicht, dass die Pipeline der Masterarbeit mit diesem Prompt getestet wurde.",
    labels: {
      placeholder: "Prompt zur Karte",
      prompt: "Entferne die Garagen.",
      operation: "Entfernen · Garage",
      keyFootprint: "Grundriss",
      keyTarget: "Beispielgarage",
      keyRemoved: "Entfernt",
      countBefore: "4 Grundrisse",
      countAfter: "3 Grundrisse",
    },
  },
  it: {
    stops: [
      { name: "Quattro impronte", text: "Tre case e un piccolo garage isolato. Ogni edificio è un’impronta distinta." },
      { name: "Leggere il prompt", text: "Il prompt scritto chiede di rimuovere i garage. Sulla mappa non è ancora cambiato nulla." },
      { name: "Indicare il bersaglio", text: "L’operazione è la rimozione. Il suo bersaglio è il garage indicato per questo esempio, accanto alla casa a cui appartiene." },
      { name: "Applicare la rimozione", text: "Il garage non c’è più. Le tre case non si sono spostate né hanno cambiato forma." },
    ],
    note: "Geometria e prompt sono stati disegnati per questa pagina. Il garage è indicato a mano: l’esempio non deduce l’uso di un edificio dalle sue dimensioni e non dimostra che la pipeline della tesi sia stata provata con questo prompt.",
    labels: {
      placeholder: "Prompt per la mappa",
      prompt: "Rimuovi i garage.",
      operation: "Rimozione · garage",
      keyFootprint: "Impronta",
      keyTarget: "Garage di esempio",
      keyRemoved: "Rimosso",
      countBefore: "4 impronte",
      countAfter: "3 impronte",
    },
  },
};
