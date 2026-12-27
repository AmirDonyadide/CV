import type { LocalizedSceneCopy } from "../scene.types";

type Label =
  | "navClasses" | "navAbout" | "titleFirst" | "titleSecond"
  | "keyCards" | "widthWide" | "widthMedium" | "widthNarrow";

/** Names inside the drawn page that are the same in every language: the brand and three class names. */
export const reflowNames = { brand: "PoliYoga", classes: ["Flow", "Balance", "Restore"] } as const;

export const reflowCopy: LocalizedSceneCopy<Label> = {
  en: {
    stops: [
      { name: "Desktop layout", text: "An invented academy page in a wide window: a title, two navigation links and three class cards in a row." },
      { name: "Identify the class cards", text: "The three cards are the elements to follow. They are marked and keep their order." },
      { name: "Two columns", text: "The window narrows. The same cards wrap into two columns, and the navigation links give way to a menu button." },
      { name: "Phone stack", text: "At phone width the cards stack in their original order under the menu button." },
    ],
    note: "An illustrative interface drawn for this page, not a screenshot. PoliYoga was a team project and its repository is not public; I contributed frontend, UX and database-backed features.",
    labels: {
      navClasses: "Classes",
      navAbout: "About",
      titleFirst: "A little space",
      titleSecond: "for yourself.",
      keyCards: "Class cards",
      widthWide: "Wide window",
      widthMedium: "Narrower window",
      widthNarrow: "Phone width",
    },
  },
  de: {
    stops: [
      { name: "Desktop-Layout", text: "Eine erfundene Akademie-Seite in einem breiten Fenster: ein Titel, zwei Navigationslinks und drei Kurskarten in einer Reihe." },
      { name: "Kurskarten erkennen", text: "Die drei Karten sind die Elemente, denen man folgt. Sie sind markiert und behalten ihre Reihenfolge." },
      { name: "Zwei Spalten", text: "Das Fenster wird schmaler. Dieselben Karten brechen in zwei Spalten um, und die Navigationslinks weichen einem Menü-Button." },
      { name: "Stapel in Handybreite", text: "In Handybreite stapeln sich die Karten in ihrer ursprünglichen Reihenfolge unter dem Menü-Button." },
    ],
    note: "Eine für diese Seite gezeichnete, illustrative Oberfläche, kein Screenshot. PoliYoga war ein Teamprojekt, sein Repository ist nicht öffentlich; ich habe Frontend, UX und datenbankgestützte Funktionen beigetragen.",
    labels: {
      navClasses: "Kurse",
      navAbout: "Über uns",
      titleFirst: "Ein wenig Raum",
      titleSecond: "für dich.",
      keyCards: "Kurskarten",
      widthWide: "Breites Fenster",
      widthMedium: "Schmaleres Fenster",
      widthNarrow: "Handybreite",
    },
  },
  it: {
    stops: [
      { name: "Layout desktop", text: "La pagina inventata di un’accademia in una finestra larga: un titolo, due link di navigazione e tre schede dei corsi in fila." },
      { name: "Individuare le schede", text: "Le tre schede sono gli elementi da seguire. Sono evidenziate e mantengono il loro ordine." },
      { name: "Due colonne", text: "La finestra si restringe. Le stesse schede si dispongono su due colonne e i link di navigazione lasciano il posto a un pulsante menu." },
      { name: "In colonna su telefono", text: "Alla larghezza di un telefono le schede si impilano nell’ordine originale sotto il pulsante menu." },
    ],
    note: "Un’interfaccia illustrativa disegnata per questa pagina, non uno screenshot. PoliYoga è stato un progetto di gruppo e il suo repository non è pubblico; ho contribuito a frontend, UX e funzionalità basate su database.",
    labels: {
      navClasses: "Corsi",
      navAbout: "Chi siamo",
      titleFirst: "Un po’ di spazio",
      titleSecond: "per te.",
      keyCards: "Schede dei corsi",
      widthWide: "Finestra larga",
      widthMedium: "Finestra più stretta",
      widthNarrow: "Larghezza telefono",
    },
  },
};
