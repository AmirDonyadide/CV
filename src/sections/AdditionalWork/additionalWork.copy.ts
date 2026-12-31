import { furtherProjectNames } from "../../data/projects.ts";
import type { Locale } from "../Hero/hero.types";
import type { AdditionalWorkCopy } from "./additionalWork.types";

const projects = {
  en: [
    {
      id: "landsat" as const,
      title: furtherProjectNames.landsat,
      type: "Remote sensing toolkit",
      description: "Co-authored Python package on PyPI for Landsat 7–9 scenes: extracts metadata, merges and reprojects bands, and computes indices such as NDVI.",
      technologies: ["Python", "Rasterio", "NumPy"],
      href: "https://github.com/AmirDonyadide/LandsatToolkit",
      context: "Public repository",
    },
    {
      id: "layeralterator" as const,
      title: furtherProjectNames.layeralterator,
      type: "Raster simulation",
      description: "Python tool for what-if land-cover scenarios: edits raster layers inside vector polygons by fixed value or percentage, checks CRS, and renormalizes fraction layers.",
      technologies: ["Python", "Rasterio", "GeoPandas", "NumPy"],
      href: "https://github.com/AmirDonyadide/LayerAlterator",
      context: "Public repository",
    },
    {
      id: "poliyoga" as const,
      title: furtherProjectNames.poliyoga,
      type: "Responsive web application",
      description: "Team project: a responsive website for a yoga academy. I contributed frontend, UX, and database-backed features for profiles and activities.",
      technologies: ["Nuxt", "Vue", "TypeScript", "Supabase"],
      context: "Repository not public",
    },
    {
      id: "classifier" as const,
      title: furtherProjectNames.classifier,
      type: "Computer vision coursework",
      description: "KIT course team project: trained a custom CNN and a fine-tuned ResNet18 to separate car from non-car images, then compared accuracy and misclassifications.",
      technologies: ["PyTorch", "Torchvision", "Scikit-learn", "TensorBoard"],
      href: "https://github.com/AmirDonyadide/DL4CVRS",
      context: "Public repository",
    },
  ],
  de: [
    {
      id: "landsat" as const,
      title: furtherProjectNames.landsat,
      type: "Fernerkundungs-Toolkit",
      description: "Gemeinsam entwickeltes Python-Paket auf PyPI für Szenen von Landsat 7–9: liest Metadaten aus, kombiniert und reprojiziert Bänder und berechnet Indizes wie den NDVI.",
      technologies: ["Python", "Rasterio", "NumPy"],
      href: "https://github.com/AmirDonyadide/LandsatToolkit",
      context: "Öffentliches Repository",
    },
    {
      id: "layeralterator" as const,
      title: furtherProjectNames.layeralterator,
      type: "Rastersimulation",
      description: "Python-Werkzeug für Was-wäre-wenn-Szenarien der Landbedeckung: ändert Rasterebenen innerhalb von Vektorpolygonen per Festwert oder Prozentsatz, prüft das CRS und normalisiert Anteilsebenen neu.",
      technologies: ["Python", "Rasterio", "GeoPandas", "NumPy"],
      href: "https://github.com/AmirDonyadide/LayerAlterator",
      context: "Öffentliches Repository",
    },
    {
      id: "poliyoga" as const,
      title: furtherProjectNames.poliyoga,
      type: "Responsive Webanwendung",
      description: "Teamprojekt: eine responsive Website für eine Yoga-Akademie. Mein Beitrag: Frontend, UX und datenbankgestützte Funktionen für Profile und Aktivitäten.",
      technologies: ["Nuxt", "Vue", "TypeScript", "Supabase"],
      context: "Repository nicht öffentlich",
    },
    {
      id: "classifier" as const,
      title: furtherProjectNames.classifier,
      type: "Computer-Vision-Kursprojekt",
      description: "Teamprojekt in einem KIT-Kurs: ein eigenes CNN und ein feinabgestimmtes ResNet18 trainiert, um Auto- von Nicht-Auto-Bildern zu unterscheiden; dann Genauigkeit und Fehlklassifikationen verglichen.",
      technologies: ["PyTorch", "Torchvision", "Scikit-learn", "TensorBoard"],
      href: "https://github.com/AmirDonyadide/DL4CVRS",
      context: "Öffentliches Repository",
    },
  ],
  it: [
    {
      id: "landsat" as const,
      title: furtherProjectNames.landsat,
      type: "Toolkit di telerilevamento",
      description: "Pacchetto Python su PyPI, di cui sono coautore, per scene Landsat 7–9: estrae i metadati, unisce e riproietta le bande e calcola indici come l’NDVI.",
      technologies: ["Python", "Rasterio", "NumPy"],
      href: "https://github.com/AmirDonyadide/LandsatToolkit",
      context: "Repository pubblico",
    },
    {
      id: "layeralterator" as const,
      title: furtherProjectNames.layeralterator,
      type: "Simulazione raster",
      description: "Strumento Python per scenari ipotetici di copertura del suolo: modifica i layer raster all’interno di poligoni vettoriali con valore fisso o percentuale, verifica il CRS e rinormalizza i layer di frazione.",
      technologies: ["Python", "Rasterio", "GeoPandas", "NumPy"],
      href: "https://github.com/AmirDonyadide/LayerAlterator",
      context: "Repository pubblico",
    },
    {
      id: "poliyoga" as const,
      title: furtherProjectNames.poliyoga,
      type: "Applicazione web responsive",
      description: "Progetto di gruppo: un sito responsive per un’accademia di yoga. Ho contribuito al frontend, alla UX e alle funzionalità basate su database per profili e attività.",
      technologies: ["Nuxt", "Vue", "TypeScript", "Supabase"],
      context: "Repository non pubblico",
    },
    {
      id: "classifier" as const,
      title: furtherProjectNames.classifier,
      type: "Progetto didattico di computer vision",
      description: "Progetto di gruppo di un corso al KIT: abbiamo addestrato una CNN personalizzata e una ResNet18 con fine-tuning per distinguere le immagini di auto dalle altre, poi confrontato accuratezza ed errori di classificazione.",
      technologies: ["PyTorch", "Torchvision", "Scikit-learn", "TensorBoard"],
      href: "https://github.com/AmirDonyadide/DL4CVRS",
      context: "Repository pubblico",
    },
  ],
};

export const additionalWorkCopy: Record<Locale, AdditionalWorkCopy> = {
  en: {
    openProject: "Open repository",
    technologiesLabel: "Technologies",
    projects: projects.en,
  },
  de: {
    openProject: "Repository öffnen",
    technologiesLabel: "Technologien",
    projects: projects.de,
  },
  it: {
    openProject: "Apri il repository",
    technologiesLabel: "Tecnologie",
    projects: projects.it,
  },
};
