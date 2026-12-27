import type { LocalizedSceneCopy } from "../scene.types";

type Label = "examples" | "classifier" | "car" | "notCar" | "keyGroups";

export const classifierCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "Four examples", text: "Four drawings stand for input images: two different cars, a bicycle and a tree." },
      { name: "Through the classifier", text: "Each example passes through the classifier, shown here as a symbol. The project compared two such models." },
      { name: "Two paths", text: "The examples leave on two paths: one for the class car, one for everything else." },
      { name: "Two groups", text: "The same four drawings settle in their groups: the two cars in one, the bicycle and the tree in the other." },
    ],
    note: "The sorting is drawn by hand; it shows the task, not predictions. In the course project a custom CNN and a fine-tuned ResNet18 were trained on car and non-car images and compared by accuracy and misclassifications.",
    labels: {
      examples: "Examples",
      classifier: "Classifier",
      car: "Car",
      notCar: "Not car",
      keyGroups: "Sorted by hand",
    },
  },
  de: {
    stops: [
      { name: "Vier Beispiele", text: "Vier Zeichnungen stehen für Eingabebilder: zwei verschiedene Autos, ein Fahrrad und ein Baum." },
      { name: "Durch den Klassifikator", text: "Jedes Beispiel durchläuft den Klassifikator, hier als Symbol gezeichnet. Im Projekt wurden zwei solche Modelle verglichen." },
      { name: "Zwei Wege", text: "Die Beispiele verlassen ihn auf zwei Wegen: einem für die Klasse Auto und einem für alles andere." },
      { name: "Zwei Gruppen", text: "Dieselben vier Zeichnungen ordnen sich in ihre Gruppen ein: die beiden Autos in die eine, Fahrrad und Baum in die andere." },
    ],
    note: "Die Zuordnung ist von Hand gezeichnet; sie zeigt die Aufgabe, keine Vorhersagen. Im Kursprojekt wurden ein eigenes CNN und ein feinabgestimmtes ResNet18 mit Auto- und Nicht-Auto-Bildern trainiert und nach Genauigkeit und Fehlklassifikationen verglichen.",
    labels: {
      examples: "Beispiele",
      classifier: "Klassifikator",
      car: "Auto",
      notCar: "Kein Auto",
      keyGroups: "Von Hand sortiert",
    },
  },
  it: {
    stops: [
      { name: "Quattro esempi", text: "Quattro disegni rappresentano le immagini in ingresso: due auto diverse, una bicicletta e un albero." },
      { name: "Attraverso il classificatore", text: "Ogni esempio passa attraverso il classificatore, qui disegnato come simbolo. Nel progetto sono stati confrontati due modelli di questo tipo." },
      { name: "Due percorsi", text: "Gli esempi escono lungo due percorsi: uno per la classe auto, uno per tutto il resto." },
      { name: "Due gruppi", text: "Gli stessi quattro disegni si dispongono nei loro gruppi: le due auto in uno, la bicicletta e l’albero nell’altro." },
    ],
    note: "L’assegnazione ai gruppi è disegnata a mano; mostra il compito, non delle previsioni. Nel progetto del corso sono state addestrate una CNN personalizzata e una ResNet18 con fine-tuning su immagini di auto e non auto, confrontate per accuratezza ed errori di classificazione.",
    labels: {
      examples: "Esempi",
      classifier: "Classificatore",
      car: "Auto",
      notCar: "Non auto",
      keyGroups: "Assegnati a mano",
    },
  },
};
