import { localeOpenGraphTags, supportedLocales } from "../i18n/routing";
import type { Locale } from "../sections/Hero/hero.types";
import {
  absoluteLocalizedUrl,
  languageAlternates,
  openGraphLocale,
  robotsForRoute,
  seoPageForRoute,
  siteOrigin,
} from "./seo.data";
import { socialPreviewTags } from "./socialPreview";

function setMeta(selector: string, attribute: "content", value: string) {
  document.querySelector<HTMLMetaElement>(selector)?.setAttribute(attribute, value);
}

function updateLanguageAlternates(routePath: string) {
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => link.remove());
  const canonical = document.querySelector('link[rel="canonical"]');

  languageAlternates(routePath).forEach(({ href, hrefLang }) => {
    const link = document.createElement("link");
    link.rel = "alternate";
    link.hreflang = hrefLang;
    link.href = href;
    canonical?.before(link);
  });
}

function updateOpenGraphLocales(locale: Locale) {
  setMeta('meta[property="og:locale"]', "content", openGraphLocale(locale));
  document.querySelectorAll('meta[property="og:locale:alternate"]').forEach((meta) => meta.remove());
  const localeMeta = document.querySelector('meta[property="og:locale"]');

  supportedLocales
    .filter((item) => item !== locale)
    .forEach((item) => {
      const meta = document.createElement("meta");
      meta.setAttribute("property", "og:locale:alternate");
      meta.content = localeOpenGraphTags[item];
      localeMeta?.after(meta);
    });
}

export function applySeo(locale: Locale, routePath: string) {
  const page = seoPageForRoute(locale, routePath);
  const canonical = absoluteLocalizedUrl(routePath, locale);

  document.documentElement.lang = locale;
  document.title = page.title;
  setMeta('meta[name="description"]', "content", page.description);
  setMeta('meta[name="robots"]', "content", robotsForRoute(routePath));
  setMeta('meta[property="og:title"]', "content", page.title);
  setMeta('meta[property="og:description"]', "content", page.description);
  setMeta('meta[property="og:url"]', "content", canonical);
  setMeta('meta[name="twitter:title"]', "content", page.title);
  setMeta('meta[name="twitter:description"]', "content", page.description);
  // Only where the build has written them: a missing page has no picture.
  if (document.querySelector('meta[property="og:image"]')) {
    socialPreviewTags(locale, siteOrigin).forEach(([attribute, key, content]) => setMeta(`meta[${attribute}="${key}"]`, "content", content));
  }
  document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute("href", canonical);
  updateLanguageAlternates(routePath);
  updateOpenGraphLocales(locale);

  void updateStructuredData(locale, routePath, canonical);
}

/** The page came with the description of its own address. Only another language needs a new one, and the texts for it. */
async function updateStructuredData(locale: Locale, routePath: string, canonical: string) {
  const script = document.querySelector<HTMLScriptElement>("#structured-data");
  if (!script || script.dataset.page === canonical) return;
  script.dataset.page = canonical;
  const loaded = await import("./structuredData").catch(() => null);
  // The language may have been changed again in the meantime.
  if (loaded && script.dataset.page === canonical) script.textContent = JSON.stringify(loaded.structuredDataForRoute(locale, routePath) ?? {});
}
