import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { newTabLabels } from "../../components/a11y/a11y.copy";
import { Icon } from "../../components/icons/Icon";
import { deferUntilNearViewport } from "../../motion/deferUntilNearViewport";
import {
  RAIL_HOLD_QUERY, REDUCED_MOTION_QUERY, WIDE_LAYOUT_QUERY, additionalWorkPanel, nextOpenExample, railScrollsExamples, shownExample,
} from "../../motion/layoutMode";
import { requestScrollRefresh } from "../../motion/scrollRefresh";
import { useMediaQuery } from "../../motion/useMediaQuery";
import { useScrollRefreshOnResize } from "../../motion/useScrollRefreshOnResize";
import { SceneExample, preloadScene } from "../../scenes/SceneRenderer";
import { SceneScrollTrack } from "../../scenes/SceneScrollTrack";
import { SceneStartContext } from "../../scenes/sceneStart";
import { additionalScenes } from "../../scenes/scenes.registry";
import type { Locale } from "../Hero/hero.types";
import { additionalWorkCopy } from "./additionalWork.copy";
import type { AdditionalProject, AdditionalProjectId } from "./additionalWork.types";
import { useAdditionalWorkScroll, type ListPresence } from "./useAdditionalWorkScroll";
import { useExampleFocus } from "./useExampleFocus";
import styles from "./AdditionalWork.module.css";

interface AdditionalWorkProps {
  locale: Locale;
}

const RAIL_PANEL_ID = "additional-example";
const inlinePanelId = (id: AdditionalProjectId) => `additional-example-${id}`;

/** Milliseconds the example that is replaced in the rail takes to fade out. */
const RAIL_FADE = 240;
/** Milliseconds after which an example that was closing in place counts as closed, whether or not its panel said so. */
const CLOSE_TIMEOUT = 700;
/** Milliseconds a card chosen with the keyboard waits for its example to reach the rail before the focus is left alone. */
const FOCUS_TIMEOUT = 2400;
/** The inputs by which a visitor takes over while the page is on its way to a chosen card. */
const TAKEOVER_INPUTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
/** Controls inside the example that is shown in the rail, in tab order. */
const RAIL_STOPS = "[data-rail-panel]:not([data-leaving]) :is(button, a[href], input)";

interface ProjectRowProps {
  exampleLabel: string;
  /** True while this project's example is the one shown. */
  expanded: boolean;
  /** Set when the example opens in place, under this row. */
  inline: boolean;
  /** True while the example that was open in place is closing: it stays mounted until it has closed. */
  closing: boolean;
  locale: Locale;
  /**
   * Shows this project's example, or closes it where it is open in place. `row` is the card
   * that was used, and `byKeyboard` tells whether a key was used for it rather than a pointer.
   */
  onChoose: (row: HTMLElement, byKeyboard: boolean) => void;
  onClosed: () => void;
  openLabel: string;
  project: AdditionalProject;
  technologiesLabel: string;
}

function ProjectRow({
  exampleLabel, expanded, inline, closing, locale, onChoose, onClosed, openLabel, project, technologiesLabel,
}: ProjectRowProps) {
  const scene = additionalScenes[project.id];
  const preload = () => preloadScene(scene);

  return (
    <li className={styles.projectItem} data-active={expanded ? "true" : undefined} data-example-track={project.id}>
      <article className={styles.projectRow} data-example-row>
        <div className={styles.rowTitle}>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
        </div>
        <div className={styles.rowMeta}>
          <span>{project.type}</span>
          <ul aria-label={technologiesLabel}>
            {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
          </ul>
        </div>
        <div className={styles.rowActions}>
          {/* The button reaches over the whole card (see the stylesheet), so a click anywhere on the
              card is a click on it, and a keyboard or a screen reader meets one plain button. */}
          <button
            className={styles.rowAction}
            type="button"
            data-example-button
            onClick={(event) => {
              const row = event.currentTarget.closest<HTMLElement>("[data-example-row]");
              // A click made with a key carries no count of mouse clicks.
              if (row) onChoose(row, event.detail === 0);
            }}
            onPointerEnter={preload}
            onFocus={preload}
            aria-controls={inline ? inlinePanelId(project.id) : RAIL_PANEL_ID}
            // In place the button opens and closes its panel. Beside the list one example is
            // always shown, so the button is the pressed one of four and cannot be released.
            aria-expanded={inline ? expanded : undefined}
            aria-pressed={inline ? undefined : expanded}
            aria-label={`${exampleLabel}: ${project.title}`}
          >
            <span>{exampleLabel}</span>
            <Icon className={styles.disclosureGlyph} name="chevron-down" />
          </button>
          {project.href ? (
            <a
              className={styles.rowAction}
              href={project.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`${openLabel}: ${project.title} (${newTabLabels[locale]})`}
            >
              <span>{openLabel}</span>
              <Icon name="arrow-up-right" />
            </a>
          ) : (
            <span className={styles.rowNote}>{project.context}</span>
          )}
        </div>
      </article>

      {inline ? (
        <div
          id={inlinePanelId(project.id)}
          className={styles.inlineExample}
          data-open={expanded ? "" : undefined}
          inert={!expanded}
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget && !expanded) onClosed();
          }}
        >
          <div className={styles.inlineClip}>
            {expanded || closing ? (
              // In place the example is held in view while it plays, like the examples of a case study.
              <SceneScrollTrack scenes={[scene]} travel={0.8}>
                <SceneExample id={scene} locale={locale} heading="h4" />
              </SceneScrollTrack>
            ) : null}
          </div>
        </div>
      ) : null}
    </li>
  );
}

export function AdditionalWork({ locale }: AdditionalWorkProps) {
  const copy = additionalWorkCopy[locale];
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const panel = additionalWorkPanel(useMediaQuery(WIDE_LAYOUT_QUERY));
  // Beside the list, scroll picks the example and plays it; with reduced motion or in a low window the visitor picks it.
  const scrolled = railScrollsExamples(panel, reducedMotion, useMediaQuery(RAIL_HOLD_QUERY));
  useScrollRefreshOnResize(sectionRef);

  // The four drawings are fetched once the section is near: an example then opens, or follows the
  // scroll into the rail, at its full height instead of growing out of a placeholder.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    return deferUntilNearViewport(section, () => Object.values(additionalScenes).forEach(preloadScene), { rootMargin: "900px 0px" });
  }, []);

  // The project whose example the visitor chose. Beside the list one example is always shown; in place all start closed.
  const [openId, setOpenId] = useState<AdditionalProjectId | null>(null);
  // The example that is closing in place, kept mounted until its panel has closed.
  const [closingId, setClosingId] = useState<AdditionalProjectId | null>(null);
  // The project scroll has reached, where scroll picks the example, and whether the visitor is at the list.
  const [scrollIndex, setScrollIndex] = useState(0);
  const [presence, setPresence] = useState<ListPresence>("away");
  // True once the visitor has closed an example in place, until they choose one again: a change of layout opens none for them.
  const [closedByHand, setClosedByHand] = useState(false);
  const firstId = copy.projects[0].id;
  // Where scroll no longer picks the example (a narrower or lower window, reduced motion), the one in
  // play becomes the visitor's choice if they came to it there themselves: it stays in the rail, or opens
  // under its card. Otherwise the one they had chosen before stays. And where scroll starts to pick it,
  // the open one is the one it starts from.
  const [scrolledBefore, setScrolledBefore] = useState(scrolled);
  if (scrolledBefore !== scrolled) {
    setScrolledBefore(scrolled);
    const inPlay = copy.projects[scrollIndex]?.id;
    const theirs = presence === "read" && (panel === "rail" || !closedByHand);
    if (!scrolled && inPlay && (theirs || (panel === "rail" && presence === "there" && openId === null))) setOpenId(inPlay);
    if (scrolled && openId) setScrollIndex(copy.projects.findIndex((project) => project.id === openId));
  }
  const shownId = scrolled ? copy.projects[scrollIndex]?.id ?? firstId : shownExample(panel, openId, firstId);
  const shownProject = copy.projects.find((project) => project.id === shownId);

  // Where scroll picks the example, the keyboard has a short way from a card to its example and back: the
  // rail follows the whole list in the document. So the rail takes the focus when a card is used with a
  // key, and from there the Tab key leads back to that card or on to the next one. Who comes to the rail
  // by the Tab key alone, past the last card or back from the section below, goes on in the order of the
  // document. That way out has to stay: with the short way always in force, Tab went round for ever
  // between the last card and the example.
  const regionRef = useRef<HTMLDivElement>(null);
  const scrollIndexRef = useRef(0);
  // The example a card was used for with a key: the rail takes the focus once it shows it.
  const wanted = useRef<{ id: AdditionalProjectId; cancel: () => void } | null>(null);
  // Set when the example in the rail is about to be replaced while the focus is on one of its controls.
  const keepFocus = useRef(false);
  // True while the focus is in the rail because a card was used with a key.
  const cameFromCard = useRef(false);
  const dropWanted = useCallback(() => {
    wanted.current?.cancel();
    wanted.current = null;
  }, []);
  useEffect(() => dropWanted, [dropWanted]);

  const reach = useCallback((index: number) => {
    if (index !== scrollIndexRef.current) {
      const region = regionRef.current;
      keepFocus.current = !!region && region !== document.activeElement && region.contains(document.activeElement);
      scrollIndexRef.current = index;
    }
    setScrollIndex(index);
  }, []);
  const { goTo, show, startProgress, fitRail } = useAdditionalWorkScroll({
    sectionRef, enabled: scrolled, onActive: reach, onPresence: setPresence, layoutKey: locale,
  });

  useLayoutEffect(() => {
    // The example that has just entered the rail is fitted to the window before it is first painted.
    fitRail();
    const asked = wanted.current?.id === shownId;
    if (asked) dropWanted();
    // The controls the focus was on are gone with their example; the focus stays with the rail.
    if (asked) cameFromCard.current = true;
    if (asked || keepFocus.current) regionRef.current?.focus({ preventScroll: true });
    keepFocus.current = false;
  }, [shownId, dropWanted, fitRail]);

  useEffect(() => {
    const region = regionRef.current;
    const section = sectionRef.current;
    if (!scrolled || !region || !section) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (!cameFromCard.current || event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;
      const stops = Array.from(region.querySelectorAll<HTMLElement>(RAIL_STOPS));
      const cards = section.querySelectorAll<HTMLElement>("[data-example-button]");
      const index = scrollIndexRef.current;
      const atStart = event.target === region || event.target === stops[0];
      const atEnd = stops.length === 0 ? event.target === region : event.target === stops[stops.length - 1];
      // Back from the example to the card it belongs to; on from it to the next card. After the last
      // card's example the focus leaves the list as the document has it.
      const next = event.shiftKey ? (atStart ? cards[index] : undefined) : (atEnd ? cards[index + 1] : undefined);
      if (!next) return;
      event.preventDefault();
      next.focus();
    };
    const onFocusOut = (event: FocusEvent) => {
      // The focus has left for something else. When its control was replaced it has no other place yet: the rail takes it back.
      if (event.relatedTarget instanceof Node && !region.contains(event.relatedTarget)) cameFromCard.current = false;
    };
    region.addEventListener("keydown", onKeyDown);
    region.addEventListener("focusout", onFocusOut);
    return () => {
      cameFromCard.current = false;
      region.removeEventListener("keydown", onKeyDown);
      region.removeEventListener("focusout", onFocusOut);
    };
  }, [scrolled, panel]);

  useExampleFocus({
    sectionRef,
    layout: scrolled ? "scroll" : panel,
    rail: scrolled ? { shown: () => scrollIndexRef.current, show } : null,
    // Back in the rail, the Tab key leads on from the example as if its card had been used.
    onRestored: () => {
      cameFromCard.current = scrolled;
    },
  });

  // In the rail the example that is replaced fades out under the one that takes its place. It is
  // noted in the same render that shows the new one, so it stays mounted as it was while it fades.
  const fades = panel === "rail" && !reducedMotion;
  const [rail, setRail] = useState<{ shown: AdditionalProjectId | null; leaving: AdditionalProjectId | null }>({ shown: shownId, leaving: null });
  if (rail.shown !== shownId) setRail({ shown: shownId, leaving: fades ? rail.shown : null });
  useEffect(() => {
    if (rail.leaving === null) return;
    const timer = window.setTimeout(() => setRail((current) => ({ ...current, leaving: null })), RAIL_FADE);
    return () => window.clearTimeout(timer);
  }, [rail]);

  // An example that closes in place stays mounted until its panel has closed. A panel that is gone
  // with its layout, or whose transition never ends, must not keep it mounted for good.
  useEffect(() => {
    if (closingId === null) return;
    const timer = window.setTimeout(() => setClosingId(null), CLOSE_TIMEOUT);
    return () => window.clearTimeout(timer);
  }, [closingId]);

  const choose = useCallback((project: AdditionalProject, index: number, row: HTMLElement, byKeyboard: boolean) => {
    if (scrolled) {
      setClosedByHand(false);
      dropWanted();
      if (byKeyboard && shownId === project.id) {
        cameFromCard.current = true;
        regionRef.current?.focus({ preventScroll: true });
      } else if (byKeyboard) {
        // The rail takes the focus when the page has arrived, unless the visitor moves on first.
        const timer = window.setTimeout(dropWanted, FOCUS_TIMEOUT);
        TAKEOVER_INPUTS.forEach((input) => window.addEventListener(input, dropWanted, { passive: true }));
        wanted.current = {
          id: project.id,
          cancel: () => {
            window.clearTimeout(timer);
            TAKEOVER_INPUTS.forEach((input) => window.removeEventListener(input, dropWanted));
          },
        };
      }
      goTo(index);
      return;
    }
    if (panel === "rail") {
      setOpenId(project.id);
      return;
    }

    // In place: the card opens its example, or closes it again. Opening it closes the one that was
    // open. If that one stood above, everything below it moves up by its height, so the page is
    // scrolled by as much and the card that was used stays where it is.
    const before = row.getBoundingClientRect().top;
    const closes = openId === project.id;
    flushSync(() => {
      setClosedByHand(closes);
      setClosingId(closes && !reducedMotion ? project.id : null);
      setOpenId((open) => nextOpenExample(panel, shownExample(panel, open, firstId), project.id));
    });
    const moved = row.getBoundingClientRect().top - before;
    if (moved !== 0) window.scrollBy({ top: moved, behavior: "auto" });
    requestScrollRefresh();
  }, [scrolled, panel, goTo, openId, firstId, reducedMotion, shownId, dropWanted]);

  const railPanels = panel === "rail"
    ? copy.projects.filter((project) => project.id === shownId || project.id === rail.leaving)
    : [];

  return (
    <section
      id="additional-work"
      ref={sectionRef}
      className={styles.section}
      data-examples={scrolled ? "scroll" : panel}
      aria-labelledby="additional-work-title"
    >
      <header className={styles.sectionHeader}>
        <h2 id="additional-work-title" tabIndex={-1}>{copy.heading}</h2>
      </header>

      <div className={styles.content}>
        <ol className={styles.projectList} aria-label={copy.projectIndexLabel} data-example-list>
          {copy.projects.map((project, index) => (
            <ProjectRow
              key={project.id}
              project={project}
              locale={locale}
              inline={panel === "inline"}
              expanded={shownId === project.id}
              closing={closingId === project.id}
              onChoose={(row, byKeyboard) => choose(project, index, row, byKeyboard)}
              onClosed={() => setClosingId((closing) => (closing === project.id ? null : closing))}
              exampleLabel={copy.exampleLabel}
              openLabel={copy.openProject}
              technologiesLabel={copy.technologiesLabel}
            />
          ))}
        </ol>

        {panel === "rail" && shownProject ? (
          <div className={styles.previewRail} data-example-rail>
            {/* The region is the part that stays in view. It can take the focus, so a card used with a key leads to its example. */}
            <div
              ref={regionRef}
              id={RAIL_PANEL_ID}
              className={styles.previewSticky}
              role="region"
              aria-label={`${copy.exampleLabel}: ${shownProject.title}`}
              tabIndex={-1}
              data-rail-sticky
            >
              <SceneStartContext value={scrolled ? startProgress : null}>
                {railPanels.map((project) => {
                  const leaving = project.id !== shownId;
                  return (
                    <div
                      key={project.id}
                      className={styles.previewPanel}
                      data-rail-panel={project.id}
                      data-leaving={leaving ? "" : undefined}
                      inert={leaving}
                    >
                      {/* Hidden where the whole list is held beside the rail: it says itself whose example this is. */}
                      <p className={styles.previewName}>{project.title}</p>
                      {/* The rail follows the last project in the document, so its title is not a heading under that project. */}
                      <SceneExample id={additionalScenes[project.id]} locale={locale} heading="p" />
                    </div>
                  );
                })}
              </SceneStartContext>
            </div>
          </div>
        ) : null}

        {/* The stretches of scroll the examples play over, one under the other, while the list and the rail are held. */}
        {scrolled ? (
          <div className={styles.stretches} aria-hidden="true" data-example-stretches>
            {copy.projects.map((project) => <div key={project.id} data-example-stretch={project.id} />)}
          </div>
        ) : null}
      </div>
    </section>
  );
}
