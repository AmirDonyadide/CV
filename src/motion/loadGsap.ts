import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// The plugin for moving the page belongs to the first script: fetched with the first click, it let
// the visitor scroll on for a round trip and then pulled them away.
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export { gsap, ScrollTrigger };

export function loadGsap() {
  return Promise.resolve({ gsap, ScrollTrigger });
}
