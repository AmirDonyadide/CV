import { personName } from "../../data/person.ts";
import type { Locale } from "../Hero/hero.types";

export interface QuickCvCopy {
  navigationLabel: string;
  homeLabel: string;
  storyMode: string;
  languageLabel: string;
  downloadCv: string;
  profileLabel: string;
  contact: string;
  currentExperience: string;
  experience: string;
  education: string;
  exchangeStudy: string;
  coreTechnologies: string;
  selectedProjects: string;
  current: string;
  footer: string;
}

export const quickCvCopy: Record<Locale, QuickCvCopy> = {
  en: {
    navigationLabel: "Quick CV navigation",
    homeLabel: `${personName} — home`,
    storyMode: "Portfolio",
    languageLabel: "Language",
    downloadCv: "Download CV",
    profileLabel: "Quick CV",
    contact: "Contact",
    currentExperience: "Experience",
    experience: "Experience timeline",
    education: "Education",
    exchangeStudy: "Exchange study",
    coreTechnologies: "Skills",
    selectedProjects: "Selected projects",
    current: "Current",
    footer: "Full CV · PDF in English",
  },
  de: {
    navigationLabel: "Navigation des Kurzprofils",
    homeLabel: `${personName} – Startseite`,
    storyMode: "Portfolio",
    languageLabel: "Sprache",
    downloadCv: "Lebenslauf herunterladen",
    profileLabel: "Kurzprofil",
    contact: "Kontakt",
    currentExperience: "Erfahrung",
    experience: "Beruflicher Werdegang",
    education: "Ausbildung",
    exchangeStudy: "Austauschstudium",
    coreTechnologies: "Kenntnisse",
    selectedProjects: "Ausgewählte Projekte",
    current: "Aktuell",
    footer: "Vollständiger Lebenslauf · PDF auf Deutsch",
  },
  it: {
    navigationLabel: "Navigazione del CV in breve",
    homeLabel: `${personName} — home`,
    storyMode: "Portfolio",
    languageLabel: "Lingua",
    downloadCv: "Scarica il CV",
    profileLabel: "CV in breve",
    contact: "Contatti",
    currentExperience: "Esperienza",
    experience: "Percorso professionale",
    education: "Formazione",
    exchangeStudy: "Scambi accademici",
    coreTechnologies: "Competenze",
    selectedProjects: "Progetti selezionati",
    current: "Attuale",
    footer: "CV completo · PDF in italiano",
  },
};
