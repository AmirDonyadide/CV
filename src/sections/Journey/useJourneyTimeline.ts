import { useEffect } from "react";
import { deferUntilNearViewport } from "../../motion/deferUntilNearViewport";
import { loadGsap } from "../../motion/loadGsap";
import { requestScrollRefresh } from "../../motion/scrollRefresh";

interface UseJourneyTimelineOptions {
  sectionRef: React.RefObject<HTMLElement | null>;
}

export function useJourneyTimeline({ sectionRef }: UseJourneyTimelineOptions) {
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let active = true;
    let disposeAnimation = () => {};
    const activate = async () => {
      const { gsap } = await loadGsap();
      if (!active) return;

      const media = gsap.matchMedia();
      const context = gsap.context(() => {
      const select = gsap.utils.selector(section);
      const segments = select<SVGPathElement>("[data-journey-segment]");
      const nodes = select<SVGGElement>("[data-journey-node]");
      const entries = select<HTMLElement>("[data-journey-entry]");

      // Clear only what this timeline sets. Clearing "all" also removes the entries'
      // inline --location-x/--location-y and the nodes' transform attribute, which
      // place them on the route, so the static layout would collapse into one corner.
      const showStatic = () => {
        section.dataset.motionMode = "static";
        gsap.set(segments, { clearProps: "strokeDasharray,strokeDashoffset" });
        gsap.set(nodes, { clearProps: "opacity" });
        gsap.set(entries, { clearProps: "--lit,transform" });
      };

      media.add(
        {
          reduced: "(prefers-reduced-motion: reduce)",
          desktop: "(min-width: 70em) and (prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 69.99875em) and (prefers-reduced-motion: no-preference)",
        },
        (mediaContext) => {
          const conditions = mediaContext.conditions;
          if (!conditions || conditions.reduced) {
            showStatic();
            return;
          }

          if (conditions.mobile) {
            section.dataset.motionMode = "mobile";
            entries.forEach((entry) => {
              gsap.fromTo(
                entry,
                { "--lit": 0 },
                {
                  "--lit": 1,
                  ease: "none",
                  scrollTrigger: {
                    trigger: entry,
                    start: "top 92%",
                    end: "top 75%",
                    scrub: 0.2,
                  },
                },
              );
            });
            return;
          }

          section.dataset.motionMode = "desktop";
          const lengths = segments.map((segment) => segment.getTotalLength());
          segments.forEach((segment, index) => {
            gsap.set(segment, {
              strokeDasharray: lengths[index],
              strokeDashoffset: lengths[index],
            });
          });
          gsap.set(nodes, { opacity: 0.48 });
          // A station the route has not reached yet stands back in colour (see global.css) and a little lower.
          // Each fade names its start as well: GSAP takes a custom property off the element when the page is
          // measured again, and a fade without a start then left the later stations at full strength.
          const waiting = { "--lit": 0, y: 12 };

          const timeline = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: section.querySelector("[data-journey-stage]"),
              start: "top 78%",
              end: "bottom bottom",
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          });

          timeline
            .to(nodes[0], { opacity: 1, duration: 0.08 }, 0)
            .fromTo(entries[0], waiting, { "--lit": 1, y: 0, duration: 0.12 }, 0)
            .to(segments[0], { strokeDashoffset: 0, duration: 0.62 }, 0.02)
            .to(nodes[1], { opacity: 1, duration: 0.08 }, 0.32)
            .fromTo(entries[1], waiting, { "--lit": 1, y: 0, duration: 0.12 }, 0.32)
            .to(nodes[2], { opacity: 1, duration: 0.08 }, 0.61)
            .fromTo(entries[2], waiting, { "--lit": 1, y: 0, duration: 0.12 }, 0.61)
            .to(segments[1], { strokeDashoffset: 0, duration: 0.28 }, 0.65)
            .to(nodes[3], { opacity: 1, duration: 0.08 }, 0.86)
            .fromTo(entries[3], waiting, { "--lit": 1, y: 0, duration: 0.12 }, 0.86);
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
