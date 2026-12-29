import type { Locale } from "../sections/Hero/hero.types.ts";

export const supportedLocales: Locale[] = ["en", "de", "it"];

export const localeLanguageTags: Record<Locale, string> = {
  en: "en",
  de: "de",
  it: "it",
};

export const localeOpenGraphTags: Record<Locale, string> = {
  en: "en_US",
  de: "de_DE",
  it: "it_IT",
};

export function localeFromPath(pathname: string): Locale {
  const match = pathname.match(/^\/(de|it)(?:\/|$)/);
  return match ? match[1] as Locale : "en";
}

/** The route behind an address, without its language, its final slash or the name of the file that is served. */
export function routePathFromLocalized(pathname: string): string {
  const withoutLocale = pathname.replace(/^\/(?:de|it)(?=\/|$)/, "").replace(/\/index\.html$/, "/");
  if (!withoutLocale || withoutLocale === "/") return "/";
  const withLeadingSlash = withoutLocale.startsWith("/") ? withoutLocale : `/${withoutLocale}`;
  return withLeadingSlash.replace(/\/+$/, "");
}

/** The address of a route. It ends with a slash: GitHub Pages serves it there, and redirects to it from the address without one. */
export function localizedPath(routePath: string, locale: Locale): string {
  const route = routePathFromLocalized(routePath);
  return `${locale === "en" ? "" : `/${locale}`}${route === "/" ? "" : route}/`;
}

export function localizedHref(href: string, locale: Locale): string {
  const match = href.match(/^([^?#]*)([?#].*)?$/);
  if (!match) return href;
  return `${localizedPath(match[1] || "/", locale)}${match[2] ?? ""}`;
}
