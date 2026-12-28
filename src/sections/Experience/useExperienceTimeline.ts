import { useEffect } from "react";
import { deferUntilNearViewport } from "../../motion/deferUntilNearViewport";
import { loadGsap } from "../../motion/loadGsap";
import { requestScrollRefresh } from "../../motion/scrollRefresh";

interface UseExperienceTimelineOptions {
  sectionRef: React.RefObject<HTMLElement | null>;
}

export function useExperienceTimeline({ sectionRef }: UseExperienceTimelineOptions) {
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let active = true;
    let disposeAnimation = () => {};
    const activate = async () => {
      const { gsap, ScrollTrigger } = await loadGsap();
      if (!active) return;

      const media = gsap.matchMedia();
      const context = gsap.context(() => {
      const select = gsap.utils.selector(section);
      const path = select<SVGPathElement>("[data-experience-path]")[0];
      const nodes = select<SVGGElement>("[data-experience-node]");
      const stories = select<HTMLElement>("[data-experience-story]");

      const setStaticState = () => {
        section.dataset.motionMode = "static";
        if (path) gsap.set(path, { clearProps: "all" });
        gsap.set(stories, { clearProps: "all" });
        nodes.forEach((node) => node.removeAttribute("data-reached"));
      };

      media.add(
        {
          reduced: "(prefers-reduced-motion: reduce)",
          desktop: "(min-width: 68.75em) and (prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 68.74875em) and (prefers-reduced-motion: no-preference)",
        },
        (mediaContext) => {
          const conditions = mediaContext.conditions;
          if (!conditions || conditions.reduced) {
            setStaticState();
            return;
          }

          if (conditions.desktop) {
            section.dataset.motionMode = "desktop";
            const pathLength = path?.getTotalLength() ?? 0;
            if (path && pathLength) {
              gsap.set(path, {
                strokeDasharray: pathLength,
                strokeDashoffset: pathLength,
              });
              gsap.to(path, {
                strokeDashoffset: 0,
                ease: "none",
                scrollTrigger: {
                  trigger: section.querySelector("[data-experience-timeline]"),
                  start: "top 72%",
                  end: "bottom 36%",
                  scrub: 0.45,
                  invalidateOnRefresh: true,
                },
              });
            }

            // The job in the middle of the window leads. The others step back in colour (see global.css):
            // they are read as well, wherever the page comes to rest.
            const reach = (activeIndex: number) => nodes.forEach((node, index) => node.setAttribute("data-reached", String(index <= activeIndex)));
            gsap.set(stories, { "--lit": (index: number) => (index === 0 ? 1 : 0) });
            reach(0);

            const activateStory = (activeIndex: number) => {
              gsap.to(stories, {
                "--lit": (index: number) => (index === activeIndex ? 1 : 0),
                duration: 0.28,
                overwrite: "auto",
              });
              reach(activeIndex);
            };

            stories.forEach((story, index) => {
              ScrollTrigger.create({
                trigger: story,
                start: "top 58%",
                end: "bottom 42%",
                onEnter: () => activateStory(index),
                onEnterBack: () => activateStory(index),
              });
            });

            return () => nodes.forEach((node) => node.removeAttribute("data-reached"));
          }

          section.dataset.motionMode = "mobile";
          stories.forEach((story) => {
            gsap.fromTo(
              story,
              { "--lit": 0 },
              {
                "--lit": 1,
                ease: "none",
                scrollTrigger: {
                  trigger: story,
                  start: "top 90%",
                  end: "top 72%",
                  scrub: 0.25,
                },
              },
            );
          });
        },
      );
      }, section);

      // The section is bound when the page comes near it, often in mid-scroll: the measurement waits for the scroll to end.
      document.fonts.ready.then(() => {
        if (active) requestScrollRefresh();
      });

      disposeAnimation = () => {
        media.revert();
        context.revert();
      };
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
