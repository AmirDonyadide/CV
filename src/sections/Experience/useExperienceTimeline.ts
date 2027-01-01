import { useEffect } from "react";
import { deferUntilNearViewport } from "../../motion/deferUntilNearViewport";
import { loadGsap } from "../../motion/loadGsap";
import { requestScrollRefresh } from "../../motion/scrollRefresh";

interface UseExperienceTimelineOptions {
  sectionRef: React.RefObject<HTMLElement | null>;
}

/**
 * Beside the time axis the job that is being read leads, and its stretch of the axis is filled in. Where the
 * axis is not shown there is nothing for the scroll to point at, and the jobs simply stand there.
 */
export function useExperienceTimeline({ sectionRef }: UseExperienceTimelineOptions) {
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let active = true;
    let disposeAnimation = () => {};
    const activate = async () => {
      const { gsap, ScrollTrigger } = await loadGsap();
      if (!active) return;

      const media = gsap.matchMedia(section);
      media.add("(min-width: 68.75em) and (prefers-reduced-motion: no-preference)", () => {
        const nodes = Array.from(section.querySelectorAll<HTMLElement>("[data-experience-node]"));
        const stories = Array.from(section.querySelectorAll<HTMLElement>("[data-experience-story]"));
        const mark = (activeIndex: number) => nodes.forEach((node, index) => node.toggleAttribute("data-read", index === activeIndex));

        // The other jobs step back in colour (see global.css): they are read as well, wherever the page comes to rest.
        gsap.set(stories, { "--lit": (index: number) => (index === 0 ? 1 : 0) });
        mark(0);

        // Read from where the page stands: the last job that has come up to the middle of the window. A jump up the
        // page passes all of them at once, and triggers of their own would leave the last one marked.
        let shown = 0;
        const follow = () => {
          const line = window.innerHeight / 2;
          const activeIndex = Math.max(0, stories.filter((story) => story.getBoundingClientRect().top <= line).length - 1);
          if (activeIndex === shown) return;
          shown = activeIndex;
          gsap.to(stories, {
            "--lit": (index: number) => (index === activeIndex ? 1 : 0),
            duration: 0.28,
            overwrite: "auto",
          });
          mark(activeIndex);
        };

        ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          onUpdate: follow,
          onRefresh: follow,
        });

        return () => nodes.forEach((node) => node.removeAttribute("data-read"));
      });

      // The section is bound when the page comes near it, often in mid-scroll: the measurement waits for the scroll to end.
      document.fonts.ready.then(() => {
        if (active) requestScrollRefresh();
      });

      disposeAnimation = () => media.revert();
    };

    const cancelActivation = deferUntilNearViewport(section, () => {
      void activate();
    }, { idleTimeout: 900, rootMargin: "800px 0px" });

    return () => {
      active = false;
      cancelActivation();
      disposeAnimation();
    };
  }, [sectionRef]);
}
