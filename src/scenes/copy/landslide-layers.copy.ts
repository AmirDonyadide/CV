import type { LocalizedSceneCopy } from "../scene.types";

type Label =
  | "terrain" | "slope" | "use"
  | "keyForest" | "keyBuilt" | "keyScore" | "keyLower" | "keyMiddle" | "keyHigher";

export const layersCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "Separate layers", text: "Three layers of the same area, drawn apart: terrain as contour lines, slope as downslope ticks, and land use as forest and built-up cells." },
      { name: "Bring them together", text: "The layers move towards each other. Dashed guides join their matching corners and the summit they share." },
      { name: "Register corners and landmark", text: "The layers lie in register: every corner and the summit sit exactly above one another, so each cell means the same place in all three." },
      { name: "Illustrative susceptibility", text: "A score per cell appears on the stack, in three classes. Here it is higher on steep ground and lower under forest: a rule made up for this drawing." },
    ],
    note: "Three of the project’s ten input layers, with invented values. The project trained a Random Forest on its layers; its 0–100 score is uncalibrated classifier confidence that ranks terrain within the study area. It is not a probability that a landslide will occur.",
    labels: {
      terrain: "Terrain",
      slope: "Slope",
      use: "Land use",
      keyForest: "Forest",
      keyBuilt: "Built-up",
      keyScore: "Illustrative score",
      keyLower: "Lower",
      keyMiddle: "Middle",
      keyHigher: "Higher",
    },
  },
  de: {
    stops: [
      { name: "Getrennte Ebenen", text: "Drei Ebenen desselben Gebiets, auseinandergezogen: Gelände als Höhenlinien, Hangneigung als hangabwärts zeigende Striche und Landnutzung als Wald- und Siedlungszellen." },
      { name: "Zusammenrücken", text: "Die Ebenen rücken zusammen. Gestrichelte Hilfslinien verbinden ihre zusammengehörigen Ecken und den gemeinsamen Gipfel." },
      { name: "Zur Deckung bringen", text: "Die Ebenen liegen passgenau übereinander: Jede Ecke und der Gipfel stehen exakt übereinander, sodass jede Zelle in allen drei Ebenen denselben Ort meint." },
      { name: "Illustrative Suszeptibilität", text: "Auf dem Stapel erscheint ein Wert je Zelle in drei Klassen. Hier ist er auf steilem Gelände höher und unter Wald niedriger: eine für diese Zeichnung erfundene Regel." },
    ],
    note: "Drei der zehn Eingangsebenen des Projekts, mit erfundenen Werten. Im Projekt wurde ein Random Forest mit allen zehn Ebenen trainiert; sein 0–100-Wert ist eine unkalibrierte Klassifikator-Konfidenz, die das Gelände innerhalb des Untersuchungsgebiets in eine Rangfolge bringt. Er ist keine Wahrscheinlichkeit, dass eine Rutschung eintritt.",
    labels: {
      terrain: "Gelände",
      slope: "Hangneigung",
      use: "Landnutzung",
      keyForest: "Wald",
      keyBuilt: "Bebaut",
      keyScore: "Illustrativer Wert",
      keyLower: "Niedriger",
      keyMiddle: "Mittel",
      keyHigher: "Höher",
    },
  },
  it: {
    stops: [
      { name: "Layer separati", text: "Tre layer della stessa area, disegnati separati: il terreno come curve di livello, la pendenza come trattini rivolti a valle e l’uso del suolo come celle di bosco e di edificato." },
      { name: "Avvicinare i layer", text: "I layer si avvicinano. Guide tratteggiate uniscono gli angoli corrispondenti e la cima che hanno in comune." },
      { name: "Mettere a registro", text: "I layer sono a registro: ogni angolo e la cima sono esattamente uno sopra l’altro, così ogni cella indica lo stesso luogo in tutti e tre." },
      { name: "Suscettibilità illustrativa", text: "Sulla pila compare un punteggio per cella, in tre classi. Qui è più alto sui pendii ripidi e più basso sotto il bosco: una regola inventata per questo disegno." },
    ],
    note: "Tre dei dieci layer di input del progetto, con valori inventati. Il progetto ha addestrato un Random Forest sui propri layer; il suo punteggio 0–100 è una confidenza non calibrata del classificatore, che ordina le zone all’interno dell’area di studio. Non è la probabilità che si verifichi una frana.",
    labels: {
      terrain: "Terreno",
      slope: "Pendenza",
      use: "Uso del suolo",
      keyForest: "Bosco",
      keyBuilt: "Edificato",
      keyScore: "Punteggio illustrativo",
      keyLower: "Più basso",
      keyMiddle: "Medio",
      keyHigher: "Più alto",
    },
  },
};
