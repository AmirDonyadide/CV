import type { LocalizedSceneCopy } from "../scene.types";

type Label = "keyZone" | "keySettlement" | "keyExposed" | "count";

/** `{n}` is the number of settlements inside the zone and `{total}` the number drawn; both come from the geometry. */
export const exposureCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "The same terrain", text: "The synthetic terrain of the other two examples, seen from above." },
      { name: "Reveal the susceptible zone", text: "The zone where the illustrative score is in its higher class is drawn over the terrain. It follows the steep, open ground." },
      { name: "Overlay settlements", text: "Eight invented settlements are placed on the map. Some lie inside the zone, most outside." },
      { name: "Mark the overlap", text: "{n} of the {total} settlements lie inside the zone and are ringed. That overlap is what exposure means here: it says where people are, not what will happen to them." },
    ],
    note: "Invented terrain, zone and settlements. The project measured exposure with a population raster, counting residents in each susceptibility class; hazard (how often) and risk (expected loss) were outside its scope.",
    labels: {
      keyZone: "Susceptible zone (illustrative)",
      keySettlement: "Settlement",
      keyExposed: "Inside the zone",
      count: "{n} of {total} inside",
    },
  },
  de: {
    stops: [
      { name: "Dasselbe Gelände", text: "Das synthetische Gelände der beiden anderen Beispiele, von oben gesehen." },
      { name: "Suszeptible Zone zeigen", text: "Über das Gelände wird die Zone gelegt, in der der illustrative Wert in der höheren Klasse liegt. Sie folgt dem steilen, offenen Gelände." },
      { name: "Siedlungen einblenden", text: "Acht erfundene Siedlungen werden in die Karte gesetzt. Einige liegen in der Zone, die meisten außerhalb." },
      { name: "Überschneidung markieren", text: "{n} der {total} Siedlungen liegen in der Zone und sind eingekreist. Diese Überschneidung ist hier mit Exposition gemeint: Sie zeigt, wo Menschen sind, nicht, was ihnen geschehen wird." },
    ],
    note: "Gelände, Zone und Siedlungen sind erfunden. Das Projekt hat die Exposition mit einem Bevölkerungsraster gemessen und die Einwohner je Suszeptibilitätsklasse gezählt; Gefährdung (wie oft) und Risiko (erwarteter Schaden) lagen außerhalb des Projekts.",
    labels: {
      keyZone: "Suszeptible Zone (illustrativ)",
      keySettlement: "Siedlung",
      keyExposed: "In der Zone",
      count: "{n} von {total} in der Zone",
    },
  },
  it: {
    stops: [
      { name: "Lo stesso terreno", text: "Il terreno sintetico degli altri due esempi, visto dall’alto." },
      { name: "Mostrare la zona suscettibile", text: "Sul terreno si disegna la zona in cui il punteggio illustrativo è nella classe più alta. Segue i pendii ripidi e aperti." },
      { name: "Sovrapporre gli insediamenti", text: "Sulla mappa si collocano otto insediamenti inventati. Alcuni ricadono nella zona, la maggior parte fuori." },
      { name: "Evidenziare la sovrapposizione", text: "{n} insediamenti su {total} ricadono nella zona e sono cerchiati. Questa sovrapposizione è ciò che qui si intende per esposizione: dice dove sono le persone, non che cosa accadrà loro." },
    ],
    note: "Terreno, zona e insediamenti sono inventati. Il progetto ha misurato l’esposizione con un raster di popolazione, contando i residenti in ciascuna classe di suscettibilità; pericolosità (quanto spesso) e rischio (danno atteso) restavano fuori dal progetto.",
    labels: {
      keyZone: "Zona suscettibile (illustrativa)",
      keySettlement: "Insediamento",
      keyExposed: "Dentro la zona",
      count: "{n} su {total} dentro la zona",
    },
  },
};
