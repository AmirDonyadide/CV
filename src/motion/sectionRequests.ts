// The page arrives in two parts: the hero with the navigation, and the sections below it, which a slow
// connection brings later. A section can be asked for before it exists. The request then waits, and the
// visitor is taken there as soon as the sections stand, unless they have done something else by then.

/** What a visitor does when they carry on by themselves. */
const INPUTS = ["wheel", "touchmove", "keydown", "pointerdown"] as const;
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
const MODIFIER_KEYS: ReadonlySet<string> = new Set(["Shift", "Control", "Alt", "Meta"]);

type EventSource = Pick<EventTarget, "addEventListener" | "removeEventListener">;

/** On a button or in a field the space bar works that control and does not scroll. */
const usesSpace = ({ target }: Event, key: string) => key === " " && Boolean((target as Partial<Element> | null)?.closest?.("button, input, select, textarea"));

export function createSectionRequests() {
  let waiting: (() => void) | null = null;
  let hasTravelled = false;
  let hasScrolled = false;

  const onInput = (event: Event) => {
    const key = event.type === "keydown" ? (event as KeyboardEvent).key : null;
    if (key !== null && MODIFIER_KEYS.has(key)) return;
    waiting = null;
    if (event.type === "wheel" || event.type === "touchmove" || (key !== null && SCROLL_KEYS.has(key) && !usesSpace(event, key))) hasScrolled = true;
  };
  const travel = () => {
    waiting = null;
    hasTravelled = true;
  };

  return {
    /** Follows the visitor's input and the steps through the history. Returns the way to stop. */
    listen(source: EventSource, address: () => string) {
      // Back and Forward, or an address typed by hand, count like a page that was just opened there:
      // a section it names may still be on its way. Without a section, the page stays where the browser put it.
      const onHistory = () => {
        waiting = null;
        hasTravelled = address() === "";
        hasScrolled = false;
      };
      for (const type of INPUTS) source.addEventListener(type, onInput, { passive: true });
      source.addEventListener("popstate", onHistory);
      return () => {
        for (const type of INPUTS) source.removeEventListener(type, onInput);
        source.removeEventListener("popstate", onHistory);
      };
    },
    /** The visitor goes to a part of this page: whatever they asked for before no longer counts. */
    travel,
    /** Keeps the way to a section that is not there yet. */
    wait(arrive: () => void) {
      waiting = arrive;
    },
    isWaiting: () => waiting !== null,
    /** Hands over the request that still counts, once. */
    take() {
      const arrive = waiting;
      waiting = null;
      return arrive;
    },
    /** The visitor has not gone anywhere in this page: a place remembered for it may still be put back. */
    isWhereItOpened: () => !hasTravelled,
    /** Nor have they scrolled: the page may still go to the section its address names. */
    isUntouched: () => !hasTravelled && !hasScrolled,
  };
}

export const sectionRequests = createSectionRequests();
