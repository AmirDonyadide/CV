import { ScrollTrigger } from "./loadGsap";

/**
 * Asks ScrollTrigger to measure the page again once its layout has settled.
 * Needed whenever a block changes height by itself (a held figure that is let
 * go, an example that opens): ScrollTrigger only measures on a resize of the
 * window. This is its "safe" measurement: it waits a fifth of a second after
 * the last request and for a scroll in progress to end. A block that changes
 * height over many frames therefore costs one measurement, and a scroll is
 * never cut short by one (measuring moves the page to its top and back).
 */
export function requestScrollRefresh() {
  ScrollTrigger.refresh(true);
}
