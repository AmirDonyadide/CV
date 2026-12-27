import type { Locale } from "../Hero/hero.types";
import type { TechnicalStackCopy } from "./technicalStack.types";

const skillGroups = [
  {
    id: "programming",
    number: "01",
    skills: ["Python", "SQL", "JavaScript", "TypeScript", "C++"],
  },
  {
    id: "geospatial",
    number: "02",
    skills: ["QGIS", "ArcGIS", "GeoPandas", "Rasterio", "PostGIS", "Google Earth Engine", "Shapely"],
  },
  {
    id: "data-ml",
    number: "03",
    skills: ["Pandas", "NumPy", "Scikit-learn", "PyTorch", "Matplotlib", "Jupyter"],
  },
  {
    id: "web",
    number: "04",
    skills: ["Flask", "Dash", "Plotly", "Folium", "OpenLayers", "Vue", "Nuxt", "REST APIs", "HTML / CSS"],
  },
  {
    id: "engineering",
    number: "05",
    skills: ["Git", "Linux / Bash", "Docker", "pytest", "GitHub Actions"],
  },
];

export const technicalStackCopy: Record<Locale, TechnicalStackCopy> = {
  en: {
    heading: "Skills",
    groupLabel: "Technical skill groups",
    evidenceLabel: "Evidence",
    groups: [
      { ...skillGroups[0], title: "Programming", evidence: "LandsatToolkit · SE4G · NL2MAP study interface" },
      { ...skillGroups[1], title: "Geospatial", evidence: "NL2MAP · LayerAlterator · landslide mapping" },
      { ...skillGroups[2], title: "Data / ML", evidence: "NL2MAP · Car / Not Car classifier · landslide Random Forest" },
      { ...skillGroups[3], title: "Web", evidence: "SE4G · PoliYoga · landslide WebGIS" },
      { ...skillGroups[4], title: "Engineering", evidence: "LandsatToolkit tests · project repositories · research computing" },
    ],
  },
  de: {
    heading: "Kenntnisse",
    groupLabel: "Technische Kompetenzgruppen",
    evidenceLabel: "Nachweis",
    groups: [
      { ...skillGroups[0], title: "Programmierung", evidence: "LandsatToolkit · SE4G · NL2MAP-Studienoberfläche" },
      { ...skillGroups[1], title: "Geoinformatik", evidence: "NL2MAP · LayerAlterator · Hangrutschungskartierung" },
      { ...skillGroups[2], title: "Daten / ML", evidence: "NL2MAP · Car / Not Car Classifier · Random Forest (Hangrutschungen)" },
      { ...skillGroups[3], title: "Web", evidence: "SE4G · PoliYoga · Hangrutschungs-WebGIS" },
      { ...skillGroups[4], title: "Engineering", evidence: "LandsatToolkit-Tests · Projekt-Repositories · Research Computing" },
    ],
  },
  it: {
    heading: "Competenze",
    groupLabel: "Gruppi di competenze tecniche",
    evidenceLabel: "Esempi",
    groups: [
      { ...skillGroups[0], title: "Programmazione", evidence: "LandsatToolkit · SE4G · interfaccia dello studio NL2MAP" },
      { ...skillGroups[1], title: "Geospaziale", evidence: "NL2MAP · LayerAlterator · mappatura frane" },
      { ...skillGroups[2], title: "Dati / ML", evidence: "NL2MAP · Car / Not Car Classifier · Random Forest per le frane" },
      { ...skillGroups[3], title: "Web", evidence: "SE4G · PoliYoga · WebGIS delle frane" },
      { ...skillGroups[4], title: "Engineering", evidence: "Test di LandsatToolkit · repository dei progetti · research computing" },
    ],
  },
};
