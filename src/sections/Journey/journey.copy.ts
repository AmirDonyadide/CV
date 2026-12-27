import type { JourneyCopyByLocale } from "./journey.types";

export const journeyCopy: JourneyCopyByLocale = {
  en: {
    heading: "Education",
    routeLabel: "Academic route from Tehran to Milan, with exchange study in Karlsruhe and Bonn",
    thesisLabel: "Thesis",
    degrees: [
      {
        id: "tehran",
        city: "Tehran",
        date: "September 2018 – July 2022",
        title: "BSc Surveying Engineering",
        institution: "University of Tehran, Iran",
        grade: "Grade 16.5 / 20",
        thesis: "Application of GIS and Big Data in Smart Cities",
      },
      {
        id: "milan",
        city: "Milan",
        date: "September 2023 – March 2026",
        title: "MSc Geoinformatics Engineering",
        institution: "Politecnico di Milano, Italy",
        grade: "Grade 102 / 110",
        thesis: "Inferring Map Generalization Operations from User Prompts",
      },
    ],
    exchanges: [
      {
        id: "karlsruhe",
        city: "Karlsruhe",
        date: "April 2025 – September 2025",
        institution: "Karlsruhe Institute of Technology",
        description: "Erasmus+ · Remote sensing & geoinformation",
      },
      {
        id: "bonn",
        city: "Bonn",
        date: "October 2025 – March 2026",
        institution: "University of Bonn",
        description: "Erasmus+ · Geodesy · Master’s thesis",
      },
    ],
  },
  de: {
    heading: "Ausbildung",
    routeLabel: "Akademischer Weg von Teheran nach Mailand mit Austauschstudium in Karlsruhe und Bonn",
    thesisLabel: "Abschlussarbeit",
    degrees: [
      {
        id: "tehran",
        city: "Teheran",
        date: "September 2018 – Juli 2022",
        title: "BSc Surveying Engineering",
        institution: "Universität Teheran, Iran",
        grade: "Note 16,5 / 20",
        thesis: "Application of GIS and Big Data in Smart Cities",
      },
      {
        id: "milan",
        city: "Mailand",
        date: "September 2023 – März 2026",
        title: "MSc Geoinformatics Engineering",
        institution: "Politecnico di Milano, Italien",
        grade: "Note 102 / 110",
        thesis: "Inferring Map Generalization Operations from User Prompts",
      },
    ],
    exchanges: [
      {
        id: "karlsruhe",
        city: "Karlsruhe",
        date: "April 2025 – September 2025",
        institution: "Karlsruher Institut für Technologie",
        description: "Erasmus+ · Fernerkundung & Geoinformation",
      },
      {
        id: "bonn",
        city: "Bonn",
        date: "Oktober 2025 – März 2026",
        institution: "Universität Bonn",
        description: "Erasmus+ · Geodäsie · Masterarbeit",
      },
    ],
  },
  it: {
    heading: "Formazione",
    routeLabel: "Percorso accademico da Teheran a Milano con scambi a Karlsruhe e Bonn",
    thesisLabel: "Tesi",
    degrees: [
      {
        id: "tehran",
        city: "Teheran",
        date: "settembre 2018 – luglio 2022",
        title: "BSc Surveying Engineering",
        institution: "Università di Teheran, Iran",
        grade: "Voto 16,5 / 20",
        thesis: "Application of GIS and Big Data in Smart Cities",
      },
      {
        id: "milan",
        city: "Milano",
        date: "settembre 2023 – marzo 2026",
        title: "MSc Geoinformatics Engineering",
        institution: "Politecnico di Milano, Italia",
        grade: "Voto 102 / 110",
        thesis: "Inferring Map Generalization Operations from User Prompts",
      },
    ],
    exchanges: [
      {
        id: "karlsruhe",
        city: "Karlsruhe",
        date: "aprile 2025 – settembre 2025",
        institution: "Karlsruhe Institute of Technology",
        description: "Erasmus+ · Telerilevamento e geoinformazione",
      },
      {
        id: "bonn",
        city: "Bonn",
        date: "ottobre 2025 – marzo 2026",
        institution: "Università di Bonn",
        description: "Erasmus+ · Geodesia · Tesi magistrale",
      },
    ],
  },
};
