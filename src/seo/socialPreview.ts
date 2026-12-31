import { personName } from "../data/person.ts";
import { heroCopy } from "../sections/Hero/hero.copy.ts";
import type { Locale } from "../sections/Hero/hero.types.ts";

// The picture that stands beside a link to this site in a feed or a chat: one per language, drawn by
// scripts/render-social-previews.mjs. These three files are the only raster images of the site. They are
// named in the pages' metadata alone, so a visit does not fetch them. A changed picture gets a new
// version in its name, because the services that show it keep the old one for a long time.
export const socialPreview = { width: 1200, height: 630, type: "image/png" } as const;

export const socialPreviewFiles: Record<Locale, string> = {
  en: "assets/social/amir-donyadide-v1-en.png",
  de: "assets/social/amir-donyadide-v1-de.png",
  it: "assets/social/amir-donyadide-v1-it.png",
};

const drawing: Record<Locale, string> = {
  en: "Line drawing of a valley: an arched bridge carries a cyan route across the river, between two mountains.",
  de: "Linienzeichnung eines Tals: Eine Bogenbrücke führt eine cyanfarbene Route zwischen zwei Bergen über den Fluss.",
  it: "Disegno al tratto di una valle: un ponte ad arco porta un percorso color ciano oltre il fiume, tra due montagne.",
};

/** The tags that name the picture, with the values for a language. The build writes them and applySeo.ts keeps them in step. */
export function socialPreviewTags(locale: Locale, siteOrigin: string): ReadonlyArray<readonly [attribute: "property" | "name", key: string, content: string]> {
  const url = `${siteOrigin}/${socialPreviewFiles[locale]}`;
  const alt = socialPreviewAlt(locale);
  return [
    ["property", "og:image", url],
    ["property", "og:image:type", socialPreview.type],
    ["property", "og:image:width", String(socialPreview.width)],
    ["property", "og:image:height", String(socialPreview.height)],
    ["property", "og:image:alt", alt],
    ["name", "twitter:card", "summary_large_image"],
    ["name", "twitter:image", url],
    ["name", "twitter:image:alt", alt],
  ];
}

/** What the picture says and shows, for a reader who cannot see it. */
export const socialPreviewAlt = (locale: Locale) => `${personName}, ${heroCopy[locale].role}. ${drawing[locale]}`;
