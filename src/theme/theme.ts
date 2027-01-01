// The theme of the page. A script in index.html sets it before the first paint, by the same two rules as here:
// a choice the visitor has made comes first, and then what their system prefers, with dark where it says nothing.

export type Theme = "light" | "dark";

/** Where a choice is kept. The script in index.html reads the same name; a test compares them. */
export const THEME_KEY = "theme";
/** What the browser puts around the page: the ground of each theme (--ground in global.css). */
export const THEME_GROUND: Readonly<Record<Theme, string>> = { light: "#f4f2ec", dark: "#0b0d0f" };

const isTheme = (value: unknown): value is Theme => value === "light" || value === "dark";
export const themeFor = (chosen: unknown, prefersLight: boolean): Theme => (isTheme(chosen) ? chosen : prefersLight ? "light" : "dark");

/** What the store needs of the browser, so that it can be tested without one. */
interface ThemeWorld {
  /** Both throw where the browser keeps nothing for a site. */
  read: () => string | null;
  write: (theme: Theme) => void;
  prefersLight: () => boolean;
  /** Puts a theme on the page. */
  show: (theme: Theme) => void;
}

export interface ThemeStore {
  current: () => Theme;
  /** The visitor's own choice: it is kept, and the system is no longer followed. */
  choose: (theme: Theme) => void;
  /** Something outside may have changed: the system, another tab, or the page came back from the browser's memory. */
  look: () => void;
  /** While the page is printed it is light, whatever is on the screen: its drawings then have ink for paper. Nothing is kept of it. */
  print: (printing: boolean) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createThemeStore({ read, write, prefersLight, show }: ThemeWorld): ThemeStore {
  // Where nothing can be kept, a choice still holds for as long as the page is open.
  let own: Theme | null = null;
  const chosen = () => {
    try {
      const kept = read();
      return isTheme(kept) ? kept : own;
    } catch {
      return own;
    }
  };
  let printing = false;
  const wanted = () => (printing ? "light" : themeFor(chosen(), prefersLight()));
  let theme = wanted();
  const listeners = new Set<() => void>();
  const set = (next: Theme) => {
    if (next === theme) return;
    theme = next;
    show(next);
    listeners.forEach((listener) => listener());
  };
  return {
    current: () => theme,
    choose: (next) => {
      own = next;
      try {
        write(next);
      } catch {
        // It is lost with the page, and nothing else is.
      }
      set(next);
    },
    look: () => set(wanted()),
    print: (now) => {
      printing = now;
      set(wanted());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** The colours change in one step: no part of the page fades after the others. */
function showOnPage(theme: Theme) {
  const root = document.documentElement;
  root.toggleAttribute("data-theme-changes", true);
  root.dataset.theme = theme;
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    meta.content = THEME_GROUND[theme];
  });
  // Two frames: the first one paints the new colours, and transitions may run again after it.
  window.requestAnimationFrame(() => window.requestAnimationFrame(() => root.removeAttribute("data-theme-changes")));
}

let store: ThemeStore | undefined;
/** The one store of the page. It listens from its first use on. */
export function themeStore(): ThemeStore {
  if (store) return store;
  const light = window.matchMedia("(prefers-color-scheme: light)");
  const made = createThemeStore({
    read: () => window.localStorage.getItem(THEME_KEY),
    write: (theme) => window.localStorage.setItem(THEME_KEY, theme),
    prefersLight: () => light.matches,
    show: showOnPage,
  });
  light.addEventListener("change", made.look);
  window.addEventListener("storage", (event) => {
    if (event.key === THEME_KEY || event.key === null) made.look();
  });
  // A page that Back brings out of the browser's memory still has the theme it was left with.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) made.look();
  });
  window.addEventListener("beforeprint", () => made.print(true));
  window.addEventListener("afterprint", () => made.print(false));
  store = made;
  return made;
}
