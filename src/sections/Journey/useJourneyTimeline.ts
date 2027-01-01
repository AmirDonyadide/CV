import { useEffect } from "react";
import { deferUntilNearViewport } from "../../motion/deferUntilNearViewport";
import { loadGsap } from "../../motion/loadGsap";
import { requestScrollRefresh } from "../../motion/scrollRefresh";
import { LINE_LENGTH, stationShares } from "./journey.geometry";
import styles from "./Journey.module.css";

interface UseJourneyTimelineOptions {
  sectionRef: React.RefObject<HTMLElement | null>;
}

/** The travelled line is one dash. It is a little longer than the line and starts as much before it: neither end then shows a dot or a gap. */
const DASH = LINE_LENGTH * 1.01;
/** Shares of the timeline in which the line is drawn, at an even pace. */
const TRAVEL = { from: 0.02, to: 0.94 } as const;

/**
 * Draws the route while the page scrolls through the section, and brings each station to the front as the line
 * reaches it. Without motion the whole route is there from the start.
 */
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
      const nodes = select<SVGGElement>("[data-journey-node]");
      const entries = select<HTMLElement>("[data-journey-entry]");

      // Clear only what this timeline sets. Clearing "all" also removes the entries'
      // inline --location-x/--location-y and the nodes' transform attribute, which
      // place them on the route, so the static layout would collapse into one corner.
      const showStatic = () => {
        section.dataset.motionMode = "static";
        gsap.set("[data-journey-travelled]", { clearProps: "strokeDasharray,strokeDashoffset" });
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
            // The line beside the stations is drawn down to where the page is being read.
            gsap.fromTo(select("[data-timeline-rail] [data-journey-travelled]"), { strokeDasharray: `${DASH} ${2 * DASH}`, strokeDashoffset: DASH }, {
              strokeDashoffset: 0,
              ease: "none",
              scrollTrigger: { trigger: entries[0], start: "top 75%", endTrigger: entries[entries.length - 1], end: "top 75%", scrub: 0.2 },
            });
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

          timeline.fromTo(
            select(`.${styles.routeGraphic} [data-journey-travelled]`),
            { strokeDasharray: `${DASH} ${2 * DASH}`, strokeDashoffset: DASH },
            { strokeDashoffset: 0, duration: TRAVEL.to - TRAVEL.from },
            TRAVEL.from,
          );
          stationShares.forEach((share, index) => {
            const reached = TRAVEL.from + share * (TRAVEL.to - TRAVEL.from);
            const at = Math.max(0, reached - 0.05);
            timeline
              .to(nodes[index], { opacity: 1, duration: 0.06 }, at)
              .fromTo(entries[index], waiting, { "--lit": 1, y: 0, duration: 0.1 }, at);
          });
          // The rest belongs to the finished route.
          timeline.to({}, { duration: 0.001 }, 0.999);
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
