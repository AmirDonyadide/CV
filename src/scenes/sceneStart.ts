import { createContext } from "react";
import type { SceneId } from "./scenes.registry";

/**
 * Lets the place a scene is mounted in choose the progress of its first render.
 * A scroll track provides it, so a drawing that finishes loading in the middle
 * of its track appears at the state the page is at, not at its first step.
 * Returning undefined leaves the scene its own default.
 */
export const SceneStartContext = createContext<((id: SceneId) => number | undefined) | null>(null);
