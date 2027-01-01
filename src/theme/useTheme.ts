import { useSyncExternalStore } from "react";
import { themeStore, type Theme } from "./theme";

const subscribe = (listener: () => void) => themeStore().subscribe(listener);
const current = () => themeStore().current();

/** The theme, for what has to know it: the switch, and drawings on a canvas. Everything else has its colours from the stylesheet. */
export const useTheme = (): Theme => useSyncExternalStore(subscribe, current);
