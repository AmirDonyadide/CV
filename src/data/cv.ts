import type { Locale } from "../sections/Hero/hero.types.ts";

/** The downloadable CV: one complete document per language, with the same facts in each. */
export const cvFiles: Record<Locale, string> = {
  en: "assets/Amir-Donyadide-CV-EN.pdf",
  de: "assets/Amir-Donyadide-CV-DE.pdf",
  it: "assets/Amir-Donyadide-CV-IT.pdf",
};

/** The address of the CV in a page's language. */
export const cvHref = (locale: Locale) => `/${cvFiles[locale]}`;

/**
 * The address the German CV had before there was one CV per language. It has been shared, so the build
 * goes on answering it, with the German CV of today. No page links to it.
 */
export const formerCvFile = "assets/amirhossein-donyadidegan-cv.pdf";
