import type { LocalizedSceneCopy } from "../scene.types";

type Label = "map" | "profile" | "keyTransect" | "keySample" | "keyLevels";

export const profileCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "Contour map", text: "Contour lines of a synthetic terrain: a summit in the west and a lower shoulder in the east. The line A–B is the transect." },
      { name: "Sample the transect", text: "A sample point moves from A along the transect. Below, its elevation is drawn at the same distance from A." },
      { name: "Follow the ground", text: "Past the summit the ground drops to a saddle and rises again. Each time the point crosses a contour on the map, the profile crosses that contour’s level." },
      { name: "Complete profile", text: "The point has reached B. The profile spans the whole transect, with A and B directly below their places on the map." },
    ],
    note: "Contours and profile are computed from the same invented surface; no elevations of the study area are shown. In the project the terrain model is one input, from which slope, aspect and curvature were derived.",
    labels: {
      map: "Contour map",
      profile: "Profile A–B",
      keyTransect: "Transect",
      keySample: "Sample point",
      keyLevels: "Contour levels",
    },
  },
  de: {
    stops: [
      { name: "Höhenlinienkarte", text: "Höhenlinien eines synthetischen Geländes: ein Gipfel im Westen und eine niedrigere Schulter im Osten. Die Linie A–B ist die Profillinie." },
      { name: "Profillinie abtasten", text: "Ein Messpunkt wandert von A aus entlang der Profillinie. Darunter wird seine Höhe im selben Abstand von A eingetragen." },
      { name: "Dem Gelände folgen", text: "Hinter dem Gipfel fällt das Gelände zu einem Sattel ab und steigt wieder an. Immer wenn der Punkt auf der Karte eine Höhenlinie quert, quert das Profil deren Höhe." },
      { name: "Vollständiges Profil", text: "Der Punkt hat B erreicht. Das Profil umfasst die ganze Profillinie; A und B liegen genau unter ihren Stellen auf der Karte." },
    ],
    note: "Höhenlinien und Profil sind aus derselben erfundenen Oberfläche berechnet; Höhen des Untersuchungsgebiets werden nicht gezeigt. Im Projekt ist das Geländemodell eine Eingangsgröße, aus der Hangneigung, Hangausrichtung und Krümmung abgeleitet wurden.",
    labels: {
      map: "Höhenlinienkarte",
      profile: "Profil A–B",
      keyTransect: "Profillinie",
      keySample: "Messpunkt",
      keyLevels: "Höhenniveaus",
    },
  },
  it: {
    stops: [
      { name: "Mappa a curve di livello", text: "Curve di livello di un terreno sintetico: una cima a ovest e una spalla più bassa a est. La linea A–B è il transetto." },
      { name: "Campionare il transetto", text: "Un punto si sposta da A lungo il transetto. Sotto, la sua quota viene riportata alla stessa distanza da A." },
      { name: "Seguire il terreno", text: "Oltre la cima il terreno scende fino a una sella e poi risale. Ogni volta che il punto attraversa una curva di livello sulla mappa, il profilo attraversa la quota di quella curva." },
      { name: "Profilo completo", text: "Il punto ha raggiunto B. Il profilo copre l’intero transetto, con A e B esattamente sotto le loro posizioni sulla mappa." },
    ],
    note: "Curve di livello e profilo sono calcolati dalla stessa superficie inventata; non sono mostrate quote dell’area di studio. Nel progetto il modello del terreno è un dato di input, da cui sono state derivate pendenza, esposizione dei versanti e curvatura.",
    labels: {
      map: "Curve di livello",
      profile: "Profilo A–B",
      keyTransect: "Transetto",
      keySample: "Punto campione",
      keyLevels: "Quote delle curve",
    },
  },
};
