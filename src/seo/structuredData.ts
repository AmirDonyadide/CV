import { contactDetails } from "../data/contact.ts";
import { localeLanguageTags, supportedLocales } from "../i18n/routing.ts";
import { experienceCopy } from "../sections/Experience/experience.copy.ts";
import { heroCopy } from "../sections/Hero/hero.copy.ts";
import type { Locale } from "../sections/Hero/hero.types.ts";
import { journeyCopy } from "../sections/Journey/journey.copy.ts";
import { technicalStackCopy } from "../sections/TechnicalStack/technicalStack.copy.ts";
import { absoluteLocalizedUrl, isKnownPortfolioRoute, personName, projectSlugFromRoute, seoPageForRoute, siteOrigin } from "./seo.data.ts";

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
  alternateName: "Amir Donyadide",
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

/** The description of a page, or `null` for a page that does not exist. */
export function structuredDataForRoute(locale: Locale, routePath: string) {
  if (!isKnownPortfolioRoute(routePath)) return null;
  const page = seoPageForRoute(locale, routePath);
  const url = absoluteLocalizedUrl(routePath, locale);
  const shared = { url, inLanguage: localeLanguageTags[locale], isPartOf: { "@id": website["@id"] } };
  const slug = projectSlugFromRoute(routePath);

  if (slug) {
    // The thesis is one person's work, the course projects are a team's.
    const author = { "@type": "Person", "@id": personId, name: personName, url: `${siteOrigin}/` };
    return {
      "@context": "https://schema.org",
      "@graph": [
        website,
        { "@type": "CreativeWork", name: page.entityName, description: page.description, ...shared, ...(slug === "nl2map" ? { author } : { contributor: author }) },
      ],
    };
  }

  return {
    "@context": "https://schema.org",
    "@graph": [website, { "@type": "ProfilePage", name: page.title, description: page.description, ...shared, mainEntity: { "@id": personId } }, person(locale)],
  };
}
