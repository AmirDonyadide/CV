import { localizedPath } from "../../i18n/routing.ts";
import type { Locale } from "../../sections/Hero/hero.types.ts";

/** Milliseconds a page in another language is waited for before the one that is there stands in for it. */
const PATIENCE = 4000;

type PlainNode = Pick<Element, "getAttribute" | "hasAttribute" | "querySelectorAll">;
export type PlainPart = "page" | "sections";
/** `isStandIn`: the page is in another language, and better than nothing. */
type Present<Page> = (page: Page, isStandIn: boolean) => void;

/**
 * The plain pages this visit has seen (see seo/plainPage.ts), by language. The first one came with the
 * HTML. If the visitor has changed the language since, the page in that language is fetched, and only
 * then: a page that works never asks for it.
 */
export function createPlainPages<Page extends PlainNode>(fetchPage: (language: Locale) => Promise<Page | null>, patience = PATIENCE) {
  const pages = new Map<string, Page>();
  let first: Page | null = null;

  return {
    keep(page: Page | null) {
      if (!page) return;
      first ??= page;
      pages.set(languageOf(page), page);
    },
    /**
     * Presents the page in a language: at once if it is there, otherwise when it arrives, however late.
     * If it does not come, or not soon, the first page stands in. Returns the way to stop.
     */
    show(language: Locale, present: Present<Page>): () => void {
      // The missing page is written in every language.
      const known = pages.get(language) ?? (first?.hasAttribute("data-every-language") ? first : null);
      if (known) {
        present(known, false);
        return () => {};
      }
      let active = true;
      const standIn = () => {
        if (active && first) present(first, true);
      };
      const timer = setTimeout(standIn, patience);
      fetchPage(language).catch(() => null).then((page) => {
        clearTimeout(timer);
        if (!page || languageOf(page) !== language) return standIn();
        pages.set(language, page);
        if (active) present(page, false);
      });
      return () => {
        active = false;
        clearTimeout(timer);
      };
    },
  };
}

export const languageOf = (page: PlainNode) => page.getAttribute("lang") ?? "";

/** Copies of a page's content, so it can be shown again: its sections alone where the designed first screen still stands, or all of it. */
export const contentOf = (page: PlainNode, part: PlainPart): Node[] =>
  Array.from(page.querySelectorAll(part === "sections" ? "main > section" : ":scope > header, :scope > main"), (element) => element.cloneNode(true));

const plainPageIn = (root: ParentNode) => root.querySelector(".plain[data-from-html]");

export const plainPages = createPlainPages<Element>(async (language) => {
  // Not simply the address of this page: after a step back it can still name the language before.
  const response = await fetch(localizedPath(window.location.pathname, language));
  return response.ok ? plainPageIn(new DOMParser().parseFromString(await response.text(), "text/html")) : null;
});

/** Holds on to the plain page that came with the HTML before React takes its place. */
export const keepPlainPage = (root: HTMLElement) => plainPages.keep(plainPageIn(root));
