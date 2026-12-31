import { contactDetails } from "../data/contact.ts";
import { personName } from "../data/person.ts";
import { additionalWorkCopy } from "../sections/AdditionalWork/additionalWork.copy.ts";
import { localeLanguageTags, supportedLocales } from "../i18n/routing.ts";
import { experienceCopy } from "../sections/Experience/experience.copy.ts";
import { heroCopy } from "../sections/Hero/hero.copy.ts";
import type { Locale } from "../sections/Hero/hero.types.ts";
import { journeyCopy } from "../sections/Journey/journey.copy.ts";
import { FORECAST_MODEL, selectedWorkCopy } from "../sections/SelectedWork/selectedWork.copy.ts";
import { technicalStackCopy } from "../sections/TechnicalStack/technicalStack.copy.ts";
import { absoluteLocalizedUrl, isKnownPortfolioRoute, projectSlugFromRoute, seoPageForRoute, siteOrigin } from "./seo.data.ts";

// What the pages say about themselves to search engines (schema.org). Everything in here also stands on
// the page. The build writes it into the HTML; the browser needs this module only for a change of language.

const personId = `${siteOrigin}/#person`;
const website = {
  "@type": "WebSite",
  "@id": `${siteOrigin}/#website`,
  url: `${siteOrigin}/`,
  name: personName,
  inLanguage: supportedLocales.map((locale) => localeLanguageTags[locale]),
};

const person = (locale: Locale) => ({
  "@type": "Person",
  "@id": personId,
  name: personName,
  url: `${siteOrigin}/`,
  jobTitle: heroCopy[locale].role,
  description: heroCopy[locale].tagline,
  email: contactDetails.email.href,
  sameAs: [contactDetails.github.href, contactDetails.linkedIn.href],
  worksFor: experienceCopy[locale].roles.filter((role) => role.current).map((role) => ({ "@type": "Organization", name: role.organization })),
  // An institution is named with its country on the page; here its name is enough.
  alumniOf: journeyCopy[locale].degrees.map((degree) => ({ "@type": "CollegeOrUniversity", name: degree.institution.replace(/, [^,]+$/, "") })),
  knowsAbout: technicalStackCopy[locale].groups.flatMap((group) => group.skills),
});

/** The dashboard reads what this model has computed. The model is not part of the author's work. */
const forecastModel = { "@type": "SoftwareSourceCode", name: "FORECAST-sites", codeRepository: FORECAST_MODEL, creator: { "@type": "Organization", name: "Fraunhofer ISI" } };

/** All projects in their order: a case study by its own address, any other project by its place on the page. */
const projectList = (locale: Locale, pageUrl: string) => [
  ...selectedWorkCopy[locale].projects.map((project) => ({ name: `${project.shortTitle}: ${project.title}`, description: project.summary, url: absoluteLocalizedUrl(`/projects/${project.slug}`, locale) })),
  ...additionalWorkCopy[locale].projects.map((project) => ({ name: project.title, description: project.description, url: `${pageUrl}#${project.id}` })),
].map((item, index) => ({ "@type": "ListItem", position: index + 1, ...item }));

/** The description of a page, or `null` for a page that does not exist. */
export function structuredDataForRoute(locale: Locale, routePath: string) {
  if (!isKnownPortfolioRoute(routePath)) return null;
  const page = seoPageForRoute(locale, routePath);
  const url = absoluteLocalizedUrl(routePath, locale);
  const shared = { url, inLanguage: localeLanguageTags[locale], isPartOf: { "@id": website["@id"] } };
  const slug = projectSlugFromRoute(routePath);

  if (slug) {
    // The thesis is one person's work, every other project a team's or an institute's.
    const author = { "@type": "Person", "@id": personId, name: personName, url: `${siteOrigin}/` };
    return {
      "@context": "https://schema.org",
      "@graph": [
        website,
        { "@type": "CreativeWork", name: page.entityName, description: page.description, ...shared, ...(slug === "nl2map" ? { author } : { contributor: author }), ...(slug === "forecast-sites" ? { isBasedOn: forecastModel } : {}) },
      ],
    };
  }

  if (/^\/projects\/?$/.test(routePath)) {
    return {
      "@context": "https://schema.org",
      "@graph": [
        website,
        {
          "@type": "CollectionPage", name: page.entityName, description: page.description, ...shared, about: { "@type": "Person", "@id": personId, name: personName, url: `${siteOrigin}/` },
          mainEntity: { "@type": "ItemList", itemListElement: projectList(locale, url) },
        },
      ],
    };
  }

  return {
    "@context": "https://schema.org",
    "@graph": [website, { "@type": "ProfilePage", name: page.title, description: page.description, ...shared, mainEntity: { "@id": personId } }, person(locale)],
  };
}
