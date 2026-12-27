import { localeLanguageTags, localeOpenGraphTags, localizedPath, supportedLocales } from "../i18n/routing.ts";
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
  projects: Record<ProjectSlug, SeoPageContent>;
  quickCvLabel: string;
  quickCv: SeoPageContent;
  role: string;
  tagline: string;
}

export const seoContent: Record<Locale, LocaleSeoContent> = {
  en: {
    downloadCv: "Download CV (PDF, German)",
    quickCvLabel: "Quick CV",
    role: "Geospatial Data & Software Engineer",
    tagline: "I build spatial data pipelines, models, and WebGIS applications.",
    home: {
      title: "Amirhossein Donyadidegan | Geospatial Data & Software Engineer",
      description: "Amirhossein Donyadidegan — geospatial data pipelines, machine learning, and WebGIS. Explore projects, research, and experience.",
      entityName: "Amirhossein Donyadidegan",
    },
    quickCv: {
      title: "Quick CV | Amirhossein Donyadidegan",
      description: "Amirhossein Donyadidegan: experience, education, skills, and geospatial projects. Download the full CV.",
      entityName: "Amirhossein Donyadidegan — Quick CV",
    },
    notFound: {
      title: "Page not found | Amirhossein Donyadidegan",
      description: "The requested portfolio page could not be found.",
      entityName: "Page not found",
    },
    projects: {
      nl2map: {
        title: "NL2MAP Case Study | Amirhossein Donyadidegan",
        description: "MSc thesis: predicting map generalization operators and their parameters from short written prompts, then applying them to the geometry. Web study and Python pipeline.",
        entityName: "Inferring Map Generalization Operations from User Prompts",
      },
      se4g: {
        title: "SE4G Case Study | Amirhossein Donyadidegan",
        description: "Course team project: a Dash, Flask, and PostGIS dashboard of ISPRA IdroGEO flood-risk indicators for Italian municipalities and the Milano Cortina 2026 venues.",
        entityName: "Geoinformatics Data Visualization Dashboard",
      },
      landslide: {
        title: "Landslide Mapping Case Study | Amirhossein Donyadidegan",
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
      title: "Amirhossein Donyadidegan | Ingenieur für Geodaten und Software",
      description: "Amirhossein Donyadidegan – Geodaten-Pipelines, Machine Learning und WebGIS. Projekte, Forschung und Erfahrung.",
      entityName: "Amirhossein Donyadidegan",
    },
    quickCv: {
      title: "Kurzprofil | Amirhossein Donyadidegan",
      description: "Amirhossein Donyadidegan: Erfahrung, Ausbildung, Kenntnisse und Geodatenprojekte. Vollständigen Lebenslauf herunterladen.",
      entityName: "Amirhossein Donyadidegan – Kurzprofil",
    },
    notFound: {
      title: "Seite nicht gefunden | Amirhossein Donyadidegan",
      description: "Die angeforderte Portfolio-Seite wurde nicht gefunden.",
      entityName: "Seite nicht gefunden",
    },
    projects: {
      nl2map: {
        title: "Fallstudie NL2MAP | Amirhossein Donyadidegan",
        description: "Masterarbeit: Generalisierungsoperatoren und ihre Parameter aus kurzen geschriebenen Prompts vorhersagen und auf die Geometrie anwenden. Webstudie und Python-Pipeline.",
        entityName: "Inferring Map Generalization Operations from User Prompts",
      },
      se4g: {
        title: "Fallstudie SE4G | Amirhossein Donyadidegan",
        description: "Kursprojekt im Team: Dashboard mit Dash, Flask und PostGIS für Hochwasserrisiko-Indikatoren von ISPRA IdroGEO in italienischen Gemeinden und an den Austragungsorten von Milano Cortina 2026.",
        entityName: "Geoinformatics Data Visualization Dashboard",
      },
      landslide: {
        title: "Fallstudie Hangrutschungskartierung | Amirhossein Donyadidegan",
        description: "Teamprojekt: Hangrutschungssuszeptibilität mit Random Forest für ein 56 km² großes Gebiet in der Provinz Bergamo, mit Bevölkerungsexposition je Klasse und OpenLayers-WebGIS.",
        entityName: "AI-Based Landslide Susceptibility Mapping",
      },
    },
  },
  it: {
    downloadCv: "Scarica il CV (PDF in tedesco)",
    quickCvLabel: "CV in breve",
    role: "Ingegnere di dati geospaziali e software",
    tagline: "Sviluppo pipeline geospaziali, modelli e applicazioni WebGIS.",
    home: {
      title: "Amirhossein Donyadidegan | Ingegnere di dati geospaziali e software",
      description: "Amirhossein Donyadidegan — pipeline geospaziali, machine learning e WebGIS. Progetti, ricerca ed esperienza.",
      entityName: "Amirhossein Donyadidegan",
    },
    quickCv: {
      title: "CV in breve | Amirhossein Donyadidegan",
      description: "Amirhossein Donyadidegan: esperienza, formazione, competenze e progetti geospaziali. Scarica il CV completo.",
      entityName: "Amirhossein Donyadidegan — CV in breve",
    },
    notFound: {
      title: "Pagina non trovata | Amirhossein Donyadidegan",
      description: "La pagina del portfolio richiesta non è stata trovata.",
      entityName: "Pagina non trovata",
    },
    projects: {
      nl2map: {
        title: "Caso studio NL2MAP | Amirhossein Donyadidegan",
        description: "Tesi magistrale: predire gli operatori di generalizzazione cartografica e i loro parametri da brevi prompt scritti e applicarli alla geometria. Studio online e pipeline Python.",
        entityName: "Inferring Map Generalization Operations from User Prompts",
      },
      se4g: {
        title: "Caso studio SE4G | Amirhossein Donyadidegan",
        description: "Progetto di gruppo per un corso: dashboard Dash, Flask e PostGIS con indicatori di rischio alluvione ISPRA IdroGEO per i comuni italiani e le sedi di Milano Cortina 2026.",
        entityName: "Geoinformatics Data Visualization Dashboard",
      },
      landslide: {
        title: "Caso studio sulla suscettibilità alle frane | Amirhossein Donyadidegan",
        description: "Progetto di gruppo: suscettibilità alle frane con Random Forest per un’area di 56 km² in provincia di Bergamo, con esposizione della popolazione per classe e WebGIS OpenLayers.",
        entityName: "AI-Based Landslide Susceptibility Mapping",
      },
    },
  },
};

export function projectSlugFromRoute(routePath: string): ProjectSlug | null {
  const match = routePath.match(/^\/projects\/(nl2map|se4g|landslide)\/?$/);
  return match ? match[1] as ProjectSlug : null;
}

export function seoPageForRoute(locale: Locale, routePath: string): SeoPageContent {
  const projectSlug = projectSlugFromRoute(routePath);
  if (projectSlug) return seoContent[locale].projects[projectSlug];
  if (/^\/cv\/?$/.test(routePath)) return seoContent[locale].quickCv;
  if (routePath === "/") return seoContent[locale].home;
  return seoContent[locale].notFound;
}

export function isKnownPortfolioRoute(routePath: string): boolean {
  return routePath === "/" || /^\/cv\/?$/.test(routePath) || projectSlugFromRoute(routePath) !== null;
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

export function structuredDataForRoute(locale: Locale, routePath: string) {
  const canonical = absoluteLocalizedUrl(routePath, locale);
  const projectSlug = projectSlugFromRoute(routePath);

  if (projectSlug) {
    const page = seoContent[locale].projects[projectSlug];
    const person = {
      "@id": `${siteOrigin}/#person`,
      "@type": "Person",
      name: "Amirhossein Donyadidegan",
    };
    return {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: page.entityName,
      description: page.description,
      url: canonical,
      inLanguage: localeLanguageTags[locale],
      ...(projectSlug === "nl2map" ? { author: person } : { contributor: person }),
    };
  }

  if (!isKnownPortfolioRoute(routePath)) {
    const page = seoContent[locale].notFound;
    return {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: page.entityName,
      description: page.description,
      url: canonical,
      inLanguage: localeLanguageTags[locale],
    };
  }

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteOrigin}/#person`,
    name: "Amirhossein Donyadidegan",
    url: `${siteOrigin}/`,
    mainEntityOfPage: canonical,
    jobTitle: seoContent[locale].role,
    email: "mailto:donyadideganamir@gmail.com",
    sameAs: [
      "https://github.com/AmirDonyadide",
      "https://www.linkedin.com/in/amirhossein-donyadidegan/",
    ],
  };
}

export function openGraphLocale(locale: Locale): string {
  return localeOpenGraphTags[locale];
}
