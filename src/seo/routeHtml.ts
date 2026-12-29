import { localeOpenGraphTags, supportedLocales } from "../i18n/routing.ts";
import type { Locale } from "../sections/Hero/hero.types.ts";
import { localizedPrepaint, plainPage } from "./plainPage.ts";
import { absoluteLocalizedUrl, languageAlternates, robotsForRoute, seoPageForRoute, siteOrigin } from "./seo.data.ts";
import { socialPreviewTags } from "./socialPreview.ts";
import { structuredDataForRoute } from "./structuredData.ts";
import { replaceParts, type Replacement } from "./template.ts";

function escapeAttribute(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/** The HTML of one address, made from the built index.html. Only the build and the tests use it. */
export function localizedRouteHtml(
  indexHtml: string,
  routePath: string,
  locale: Locale,
  routeResources = "",
): string {
  const metadata = seoPageForRoute(locale, routePath);
  const canonical = absoluteLocalizedUrl(routePath, locale);
  const alternates = languageAlternates(routePath)
    .map(({ href, hrefLang }) => `    <link rel="alternate" hreflang="${hrefLang}" href="${href}" />`)
    .join("\n");
  const openGraphAlternates = supportedLocales
    .filter((item) => item !== locale)
    .map((item) => `    <meta property="og:locale:alternate" content="${localeOpenGraphTags[item]}" />`)
    .join("\n");
  const structuredData = structuredDataForRoute(locale, routePath);
  const isMissing = structuredData === null;
  const preview = socialPreviewTags(locale, siteOrigin).map(([attribute, key, content]) => `<meta ${attribute}="${key}" content="${escapeAttribute(content)}" />`).join("\n    ");

  // The order matters: later steps work on what earlier ones wrote.
  const steps: readonly Replacement[] = [
    [/<\/head>/g, () => `${routeResources}  </head>`],
    [/<html\s+lang="[^"]*">/g, () => `<html lang="${locale}">`],
    [/<title>[\s\S]*?<\/title>/g, () => `<title>${escapeAttribute(metadata.title)}</title>`],
    [/<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/g, () => `<meta name="description" content="${escapeAttribute(metadata.description)}" />`],
    [/<meta\s+name="robots"\s+content="[\s\S]*?"\s*\/>/g, () => `<meta name="robots" content="${robotsForRoute(routePath)}" />`],
    [/<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/g, () => `<meta property="og:title" content="${escapeAttribute(metadata.title)}" />`],
    [/<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/g, () => `<meta property="og:description" content="${escapeAttribute(metadata.description)}" />`],
    [/\s*<meta\s+property="og:locale(?::alternate)?"\s+content="[\s\S]*?"\s*\/>/g, () => "", supportedLocales.length],
    [
      /<meta\s+property="og:url"\s+content="[\s\S]*?"\s*\/>/g,
      () => `<meta property="og:url" content="${canonical}" />\n    <meta property="og:locale" content="${localeOpenGraphTags[locale]}" />\n${openGraphAlternates}`,
    ],
    // The picture for shared links, with the kind of card that shows it. A missing page is nothing to share.
    [/<meta\s+name="twitter:card"\s+content="summary"\s*\/>/g, (card) => isMissing ? card : preview],
    [/<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/g, () => `<meta name="twitter:title" content="${escapeAttribute(metadata.title)}" />`],
    [/<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/g, () => `<meta name="twitter:description" content="${escapeAttribute(metadata.description)}" />`],
    [/\s*<link\s+rel="alternate"\s+hreflang="[^"]+"\s+href="[^"]+"\s*\/>/g, () => "", supportedLocales.length + 1],
    [/<link\s+rel="canonical"\s+href="[\s\S]*?"\s*\/>/g, () => `${alternates}\n    <link rel="canonical" href="${canonical}" />`],
    [
      /<script\s+id="structured-data"[^>]*>[\s\S]*?<\/script>/g,
      () => isMissing ? "" : `<script id="structured-data" type="application/ld+json" data-page="${canonical}">${JSON.stringify(structuredData).replaceAll("<", "\\u003c")}</script>`,
    ],
    [/\s*<!-- development -->[\s\S]*?<!-- \/development -->/g, () => ""],
    // The drawn first screen belongs to the homepage: its styles, and its markup in the page's language.
    [/\s*<!-- prepaint -->([\s\S]*?)<!-- \/prepaint -->/g, (_, prepaint) => {
      if (routePath !== "/") return "";
      return prepaint.includes("data-prepaint-key") ? localizedPrepaint(prepaint.trimEnd(), locale) : prepaint.trimEnd();
    }, 2],
    // A missing page has no address of its own to recommend.
    [/\s*<(?:link rel="canonical"|meta property="og:url")[^>]*>/g, (tag) => isMissing ? "" : tag, 2],
    [/<div id="root"><\/div>/g, () => `<div id="root">${plainPage(locale, isMissing ? null : routePath)}</div>`],
  ];
  return steps.reduce((html, [part, by, times]) => replaceParts(html, part, by, times), indexHtml);
}
