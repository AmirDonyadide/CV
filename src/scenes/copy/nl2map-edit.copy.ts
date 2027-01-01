import type { LocalizedSceneCopy } from "../scene.types";

export const editCopy: LocalizedSceneCopy<"remove" | "join" | "simplify" | "garages" | "corners"> = {
  en: {
    labels: {
      remove: "Remove the garage", join: "and", simplify: "simplify the main building.",
      garages: "Garages", corners: "Building corners",
    },
    stops: [
      { name: "Original lot", text: "A detached garage stands beside an L-shaped building with small offsets along its walls." },
      { name: "Two targets", text: "Hatching marks the garage. Pairs of dots mark the wall details to simplify." },
      { name: "Editing both", text: "The garage fades as the small offsets collapse onto the walls." },
      { name: "The L stays", text: "The garage is gone. The main building retains its large recess and six corners." },
    ],
    note: "The buildings and combined prompt are invented for this illustration. This is not a result of a model run.",
  },
  de: {
    labels: {
      remove: "Entferne die Garage", join: "und", simplify: "vereinfache das Hauptgebäude.",
      garages: "Garagen", corners: "Gebäudeecken",
    },
    stops: [
      { name: "Grundstück", text: "Neben dem L-förmigen Gebäude mit kleinen Wandversätzen steht eine freistehende Garage." },
      { name: "Zwei Ziele", text: "Die Schraffur markiert die Garage. Punktpaare zeigen die kleinen Wandversätze." },
      { name: "Beide bearbeiten", text: "Die Garage verblasst, während sich die kleinen Versätze begradigen." },
      { name: "Die L-Form bleibt", text: "Die Garage ist entfernt. Der große Rücksprung und sechs Gebäudeecken bleiben erhalten." },
    ],
    note: "Gebäude und kombinierte Anweisung sind für dieses Beispiel erfunden. Die Zeichnung ist keine Ausgabe des Modells.",
  },
  it: {
    labels: {
      remove: "Rimuovi il garage", join: "e", simplify: "semplifica l’edificio principale.",
      garages: "Autorimesse", corners: "Vertici dell’edificio",
    },
    stops: [
      { name: "Lotto iniziale", text: "Un garage separato si trova accanto a un edificio a L con piccoli scarti lungo i muri." },
      { name: "Due obiettivi", text: "Il tratteggio indica il garage. Le coppie di punti evidenziano i dettagli del contorno." },
      { name: "Modifiche simultanee", text: "Il garage si attenua mentre i piccoli scarti si allineano ai muri." },
      { name: "Resta la forma a L", text: "Il garage è stato rimosso. Restano la rientranza principale e sei vertici." },
    ],
    note: "Gli edifici e il comando composto sono inventati per questa illustrazione. Il disegno non è un output del modello.",
  },
};
