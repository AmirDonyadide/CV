import { Component, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { localeFromPath } from "../../i18n/routing";
import { useInitialHashRestoration } from "../../motion/useInitialHashRestoration";
import type { Locale } from "../../sections/Hero/hero.types";
import { recoveryCopy } from "../../seo/recovery.copy";
import { contentOf, languageOf, plainPages, type PlainPart } from "./plainPages";

interface PageBoundaryProps {
  /** The page's language. Around the app itself it is not known: there the address tells it. */
  locale?: Locale;
  /** What is missing: the whole page, or the sections below a hero that still stands. */
  part: PlainPart;
  children: ReactNode;
}

/**
 * Stands in for a page whose script could not be fetched or stopped working. The visitor reads the plain
 * page instead and decides whether to load the page again. A script that is only slow does not come here:
 * until it arrives, Suspense shows its own placeholder.
 */
export class PageBoundary extends Component<PageBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    const { locale = localeFromPath(window.location.pathname), part, children } = this.props;
    return this.state.failed ? <PlainPage locale={locale} part={part} /> : children;
  }
}

function PlainPage({ locale, part }: { locale: Locale; part: PlainPart }) {
  const { message, reload } = recoveryCopy[locale];
  const [page, setPage] = useState<Element | null>(null);

  // The page came in one language, and the visitor may have chosen another before or after the failure.
  // A page that only stands in does not take the place of one that is being read.
  useLayoutEffect(() => (
    plainPages.show(locale, (next, isStandIn) => setPage((current) => (isStandIn ? current ?? next : next)))
  ), [locale]);

  return (
    <div className="plain">
      <div className="plain-note" role="alert">
        <p>{message}</p>
        <button type="button" onClick={() => window.location.reload()}>{reload}</button>
      </div>
      {page ? <PlainContent page={page} part={part} /> : null}
      {page ? <Arrival /> : null}
    </div>
  );
}

/** The content is HTML, so the scripts need no texts for it. React leaves the inside of this element alone. */
function PlainContent({ page, part }: { page: Element; part: PlainPart }) {
  const contentRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    contentRef.current?.replaceChildren(...contentOf(page, part));
  }, [page, part]);
  return <div ref={contentRef} lang={languageOf(page)} />;
}

/** The sections are there after all: a link that waited for one, or the page's address, still leads to it. Once, when they first stand. */
function Arrival() {
  useInitialHashRestoration();
  return null;
}
