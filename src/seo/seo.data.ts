import { personName } from "../data/person.ts";
import { caseStudySlugs, projectIds } from "../data/projects.ts";
import { localeLanguageTags, localeOpenGraphTags, localizedPath, routePathFromLocalized, supportedLocales } from "../i18n/routing.ts";
import type { Locale } from "../sections/Hero/hero.types.ts";
import type { ProjectSlug } from "../sections/SelectedWork/selectedWork.types.ts";

export const siteOrigin = "https://amirdonyadide.com";

export interface SeoPageContent {
  description: string;
  entityName: string;
  title: string;
}

interface LocaleSeoContent {
  downloadCv: string;
  home: SeoPageContent;
  notFound: SeoPageContent;
  /** The page with every project. */
  projectIndex: SeoPageContent;
  /** The case studies. */
  projects: Record<ProjectSlug, SeoPageContent>;
  quickCvLabel: string;
  quickCv: SeoPageContent;
  role: string;
  tagline: string;
}

export const seoContent: Record<Locale, LocaleSeoContent> = {
  en: {
    downloadCv: "Download CV (PDF, English)",
    quickCvLabel: "Quick CV",
    role: "Geospatial Data & Software Engineer",
    tagline: "I build spatial data pipelines, models, and WebGIS applications.",
    home: {
      title: `${personName} | Geospatial Data & Software Engineer`,
      description: `${personName} — geospatial data pipelines, machine learning, and WebGIS. Explore projects, research, and experience.`,
      entityName: personName,
    },
    quickCv: {
      title: `Quick CV | ${personName}`,
      description: `${personName}: experience, education, skills, and geospatial projects. Download the full CV.`,
      entityName: `${personName} — Quick CV`,
    },
    notFound: {
      title: `Page not found | ${personName}`,
      description: "The requested portfolio page could not be found.",
      entityName: "Page not found",
    },
    projectIndex: {
      title: `Projects | ${personName}`,
      description: `${projectIds.length} projects by ${personName}: company address geocoding, a dashboard for industrial model outputs, map generalization from language, flood risk, landslides, raster tools, a web app, and a classifier.`,
      entityName: `Projects by ${personName}`,
    },
    projects: {
      "safe-geocoding": {
        title: `SAFE Geocoding Case Study | ${personName}`,
        description: "Preparing company addresses for geocoding and checking location data at the Leibniz Institute SAFE. With an independent example: one invented address, two possible towns.",
        entityName: "SAFE Geocoding Pipeline",
      },
      "forecast-sites": {
        title: `FORECAST-sites Case Study | ${personName}`,
        description: "An interactive dashboard built at KIT’s IIP to explore outputs of FORECAST-sites, the industrial simulation model by Fraunhofer ISI: a map of sites linked with charts.",
        entityName: "FORECAST-sites · Industrial Data Dashboard",
      },
      nl2map: {
        title: `NL2MAP Case Study | ${personName}`,
        description: "MSc thesis: predicting map generalization operators and their parameters from short written prompts, then applying them to the geometry. Web study and Python pipeline.",
        entityName: "Inferring Map Generalization Operations from User Prompts",
      },
      se4g: {
        title: `SE4G Case Study | ${personName}`,
        description: "Course team project: a Dash, Flask, and PostGIS dashboard of ISPRA IdroGEO flood-risk indicators for Italian municipalities and the Milano Cortina 2026 venues.",
        entityName: "Geoinformatics Data Visualization Dashboard",
      },
      landslide: {
        title: `Landslide Mapping Case Study | ${personName}`,
        description: "Team project: Random Forest landslide susceptibility for a 56 km² area in the province of Bergamo, with population exposure per class and an OpenLayers WebGIS.",
        entityName: "AI-Based Landslide Susceptibility Mapping",
      },
    },
  },
  de: {
    downloadCv: "Lebenslauf herunterladen (PDF, Deutsch)",
    quickCvLabel: "Kurzprofil",
    role: "Ingenieur für Geodaten und Software",
    tagline: "Ich entwickle Geodaten-Pipelines, Modelle und WebGIS-Anwendungen.",
    home: {
      title: `${personName} | Ingenieur für Geodaten und Software`,
      description: `${personName} – Geodaten-Pipelines, Machine Learning und WebGIS. Projekte, Forschung und Erfahrung.`,
      entityName: personName,
    },
    quickCv: {
      title: `Kurzprofil | ${personName}`,
      description: `${personName}: Erfahrung, Ausbildung, Kenntnisse und Geodatenprojekte. Vollständigen Lebenslauf herunterladen.`,
      entityName: `${personName} – Kurzprofil`,
    },
    notFound: {
      title: `Seite nicht gefunden | ${personName}`,
      description: "Die angeforderte Portfolio-Seite wurde nicht gefunden.",
      entityName: "Seite nicht gefunden",
    },
    projectIndex: {
      title: `Projekte | ${personName}`,
      description: `${projectIds.length} Projekte von ${personName}: Geokodierung von Unternehmensadressen, Dashboard für Industriemodelle, Kartengeneralisierung aus Sprache, Hochwasser, Hangrutschungen, Rasterwerkzeuge, Webanwendung und Klassifikator.`,
      entityName: `Projekte von ${personName}`,
    },
    projects: {
      "safe-geocoding": {
        title: `Fallstudie SAFE-Geokodierung | ${personName}`,
        description: "Unternehmensadressen für die Geokodierung aufbereiten und Standortdaten prüfen, am Leibniz-Institut SAFE. Dazu ein unabhängiges Beispiel: eine erfundene Adresse, zwei mögliche Orte.",
        entityName: "SAFE Geocoding Pipeline",
      },
      "forecast-sites": {
        title: `Fallstudie FORECAST-sites | ${personName}`,
        description: "Interaktives Dashboard, entwickelt am IIP des KIT, für Ergebnisse von FORECAST-sites, dem Industriemodell des Fraunhofer ISI: eine Standortkarte, verknüpft mit Diagrammen.",
        entityName: "FORECAST-sites · Dashboard für Industriedaten",
      },
      nl2map: {
        title: `Fallstudie NL2MAP | ${personName}`,
        description: "Masterarbeit: Generalisierungsoperatoren und ihre Parameter aus kurzen geschriebenen Prompts vorhersagen und auf die Geometrie anwenden. Webstudie und Python-Pipeline.",
        entityName: "Inferring Map Generalization Operations from User Prompts",
      },
      se4g: {
        title: `Fallstudie SE4G | ${personName}`,
        description: "Kursprojekt im Team: Dashboard mit Dash, Flask und PostGIS für Hochwasserrisiko-Indikatoren von ISPRA IdroGEO in italienischen Gemeinden und an den Austragungsorten von Milano Cortina 2026.",
        entityName: "Geoinformatics Data Visualization Dashboard",
      },
      landslide: {
        title: `Fallstudie Hangrutschungskartierung | ${personName}`,
        description: "Teamprojekt: Hangrutschungssuszeptibilität mit Random Forest für ein 56 km² großes Gebiet in der Provinz Bergamo, mit Bevölkerungsexposition je Klasse und OpenLayers-WebGIS.",
        entityName: "AI-Based Landslide Susceptibility Mapping",
      },
    },
  },
  it: {
    downloadCv: "Scarica il CV (PDF, italiano)",
    quickCvLabel: "CV in breve",
    role: "Ingegnere di dati geospaziali e software",
    tagline: "Sviluppo pipeline geospaziali, modelli e applicazioni WebGIS.",
    home: {
      title: `${personName} | Ingegnere di dati geospaziali e software`,
      description: `${personName} — pipeline geospaziali, machine learning e WebGIS. Progetti, ricerca ed esperienza.`,
      entityName: personName,
    },
    quickCv: {
      title: `CV in breve | ${personName}`,
      description: `${personName}: esperienza, formazione, competenze e progetti geospaziali. Scarica il CV completo.`,
      entityName: `${personName} — CV in breve`,
    },
    notFound: {
      title: `Pagina non trovata | ${personName}`,
      description: "La pagina del portfolio richiesta non è stata trovata.",
      entityName: "Pagina non trovata",
    },
    projectIndex: {
      title: `Progetti | ${personName}`,
      description: `${projectIds.length} progetti di ${personName}: geocoding di indirizzi aziendali, dashboard per un modello industriale, generalizzazione cartografica dal linguaggio, alluvioni, frane, strumenti raster, un’app web e un classificatore.`,
      entityName: `Progetti di ${personName}`,
    },
    projects: {
      "safe-geocoding": {
        title: `Caso studio SAFE Geocoding | ${personName}`,
        description: "Preparare indirizzi aziendali per il geocoding e verificare dati di localizzazione all’Istituto Leibniz SAFE. Con un esempio indipendente: un indirizzo inventato, due località possibili.",
        entityName: "SAFE Geocoding Pipeline",
      },
      "forecast-sites": {
        title: `Caso studio FORECAST-sites | ${personName}`,
        description: "Una dashboard interattiva sviluppata all’IIP del KIT per esplorare i risultati di FORECAST-sites, il modello industriale del Fraunhofer ISI: una mappa collegata a grafici.",
        entityName: "FORECAST-sites · Dashboard di dati industriali",
      },
      nl2map: {
        title: `Caso studio NL2MAP | ${personName}`,
        description: "Tesi magistrale: predire gli operatori di generalizzazione cartografica e i loro parametri da brevi prompt scritti e applicarli alla geometria. Studio online e pipeline Python.",
        entityName: "Inferring Map Generalization Operations from User Prompts",
      },
      se4g: {
        title: `Caso studio SE4G | ${personName}`,
        description: "Progetto di gruppo per un corso: dashboard Dash, Flask e PostGIS con indicatori di rischio alluvione ISPRA IdroGEO per i comuni italiani e le sedi di Milano Cortina 2026.",
        entityName: "Geoinformatics Data Visualization Dashboard",
      },
      landslide: {
        title: `Caso studio sulla suscettibilità alle frane | ${personName}`,
        description: "Progetto di gruppo: suscettibilità alle frane con Random Forest per un’area di 56 km² in provincia di Bergamo, con esposizione della popolazione per classe e WebGIS OpenLayers.",
        entityName: "AI-Based Landslide Susceptibility Mapping",
      },
    },
  },
};

/** Every page of the site, without its language. The build, the metadata and the route matching all read this list. */
export const pageRoutes: readonly string[] = ["/", "/cv", "/projects", ...caseStudySlugs.map((slug) => `/projects/${slug}`)];

export function projectSlugFromRoute(routePath: string): ProjectSlug | null {
  const slug = routePath.match(/^\/projects\/([^/]+)\/?$/)?.[1];
  return caseStudySlugs.find((item) => item === slug) ?? null;
}

export function seoPageForRoute(locale: Locale, routePath: string): SeoPageContent {
  const projectSlug = projectSlugFromRoute(routePath);
  if (projectSlug) return seoContent[locale].projects[projectSlug];
  if (/^\/cv\/?$/.test(routePath)) return seoContent[locale].quickCv;
  if (/^\/projects\/?$/.test(routePath)) return seoContent[locale].projectIndex;
  if (routePath === "/") return seoContent[locale].home;
  return seoContent[locale].notFound;
}

export function isKnownPortfolioRoute(routePath: string): boolean {
  return pageRoutes.includes(routePathFromLocalized(routePath));
}

export function robotsForRoute(routePath: string): string {
  return isKnownPortfolioRoute(routePath) ? "index,follow" : "noindex,follow";
}

export function absoluteLocalizedUrl(routePath: string, locale: Locale): string {
  return new URL(localizedPath(routePath, locale), siteOrigin).href;
}

export function languageAlternates(routePath: string) {
  if (!isKnownPortfolioRoute(routePath)) return [];

  return [
    ...supportedLocales.map((locale) => ({
      href: absoluteLocalizedUrl(routePath, locale),
      hrefLang: localeLanguageTags[locale],
    })),
    { href: absoluteLocalizedUrl(routePath, "en"), hrefLang: "x-default" },
  ];
}

export function openGraphLocale(locale: Locale): string {
  return localeOpenGraphTags[locale];
}
