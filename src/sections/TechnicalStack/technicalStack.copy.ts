import type { Locale } from "../Hero/hero.types";
import type { SkillLine, TechnicalGroup, TechnicalStackCopy } from "./technicalStack.types";

/** One name, kept on one line. */
const CLASSIFIER = "Car\u00a0/\u00a0Not\u00a0Car";
const line = (tools: string[], ...usedIn: string[]): SkillLine => ({ tools, usedIn });

// Which project uses which tool, under the names the projects carry on the page. Each entry was checked
// against the project's public code or its case study. A tool that no project here shows stands without one.
const programming = [
  line(["Python"], "NL2MAP", "SE4G", "LandsatToolkit", "LayerAlterator", CLASSIFIER),
  line(["SQL"], "SE4G"),
  line(["JavaScript"], "NL2MAP", "Landslide"),
  line(["TypeScript"], "PoliYoga"),
  line(["C++"]),
];
const geospatial = [
  line(["GeoPandas"], "NL2MAP", "SE4G", "LayerAlterator"),
  line(["PostGIS"], "SE4G"),
  line(["QGIS"], "Landslide"),
  line(["Rasterio"], "LandsatToolkit", "LayerAlterator"),
  line(["Shapely"], "NL2MAP"),
  line(["ArcGIS", "Google Earth Engine"]),
];
const dataAndModels = [
  line(["Scikit-learn"], "NL2MAP", CLASSIFIER),
  line(["PyTorch", "Matplotlib"], CLASSIFIER),
  line(["Pandas"], "SE4G", "LayerAlterator"),
  line(["NumPy"], "LandsatToolkit", "LayerAlterator"),
  line(["Jupyter"], "LandsatToolkit", "LayerAlterator", CLASSIFIER),
];
const web = [
  line(["Flask", "Dash", "Plotly", "Folium", "REST APIs"], "SE4G"),
  line(["OpenLayers"], "Landslide"),
  line(["Vue", "Nuxt"], "PoliYoga"),
  line(["HTML / CSS"], "NL2MAP", "Landslide"),
];
const engineering = ["Git", "Linux / Bash", "Docker", "pytest", "GitHub Actions"];

const group = (id: string, title: string, lines: SkillLine[]): TechnicalGroup => ({ id, title, lines, skills: lines.flatMap(({ tools }) => tools) });

/** The groups in one language. The engineering tools serve all the work, so their places are named in words. */
const groups = (titles: [string, string, string, string, string], places: string[]): TechnicalGroup[] => [
  group("programming", titles[0], programming),
  group("geospatial", titles[1], geospatial),
  group("data-ml", titles[2], dataAndModels),
  group("web", titles[3], web),
  group("engineering", titles[4], [line(engineering, ...places)]),
];

export const technicalStackCopy: Record<Locale, TechnicalStackCopy> = {
  en: {
    heading: "Skills",
    intro: "The tools I work with, and the projects on this page that use them.",
    groupLabel: "Technical skill groups",
    groups: groups(
      ["Programming", "Geospatial", "Data / ML", "Web", "Engineering"],
      ["Project repositories", "LandsatToolkit tests", "research computing"],
    ),
  },
  de: {
    heading: "Kenntnisse",
    intro: "Die Werkzeuge, mit denen ich arbeite, und die Projekte auf dieser Seite, in denen sie eingesetzt werden.",
    groupLabel: "Technische Kompetenzgruppen",
    groups: groups(
      ["Programmierung", "Geoinformatik", "Daten / ML", "Web", "Engineering"],
      ["Projekt-Repositories", "LandsatToolkit-Tests", "Research Computing"],
    ),
  },
  it: {
    heading: "Competenze",
    intro: "Gli strumenti con cui lavoro e i progetti di questa pagina che li usano.",
    groupLabel: "Gruppi di competenze tecniche",
    groups: groups(
      ["Programmazione", "Geospaziale", "Dati / ML", "Web", "Engineering"],
      ["Repository dei progetti", "test di LandsatToolkit", "research computing"],
    ),
  },
};
