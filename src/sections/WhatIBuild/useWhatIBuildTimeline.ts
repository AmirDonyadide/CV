import { useEffect } from "react";
import type { ScrollTrigger as ScrollTriggerInstance } from "gsap/ScrollTrigger";
import { deferUntilNearViewport } from "../../motion/deferUntilNearViewport";
import { loadGsap } from "../../motion/loadGsap";

interface UseWhatIBuildTimelineOptions {
  sectionRef: React.RefObject<HTMLElement | null>;
}

export function useWhatIBuildTimeline({ sectionRef }: UseWhatIBuildTimelineOptions) {
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let active = true;
    let disposeAnimation = () => {};
    let disposeLayoutSync = () => {};
    const activate = async () => {
      const { gsap, ScrollTrigger } = await loadGsap();
      if (!active) return;

      const media = gsap.matchMedia();
      let sectionTrigger: ScrollTriggerInstance | null = null;
      const context = gsap.context(() => {
      const select = gsap.utils.selector(section);
      const header = select("[data-build-header]");
      const spatialLayers = select("[data-spatial-layer]");
      const connector = select("[data-flow-connector]");
      const data = select("[data-build-data]");
      const dataRows = select("[data-data-row]");
      const streams = select("[data-stream]");
      const model = select("[data-build-model]");
      const modelEdges = select("[data-model-edge]");
      const modelNodes = select("[data-model-node]");
      const systemArrow = select("[data-system-arrow]");
      const system = select("[data-build-system]");
      const systemControls = select("[data-system-control]");
      const desktopRailItems = select("[data-build-desktop-rail-item]");
      const desktopRailDots = select("[data-build-desktop-rail-dot]");
      const responsiveStages = select("[data-build-responsive-stage]");
      const responsiveVisuals = select("[data-build-responsive-visual]");
      const responsiveCapabilities = select("[data-build-responsive-capability]");

      const showStatic = () => {
        section.dataset.motionMode = "static";
        gsap.set(
          [
            header,
            spatialLayers,
            connector,
            data,
            dataRows,
            streams,
            model,
            modelEdges,
            modelNodes,
            systemArrow,
            system,
            systemControls,
            desktopRailItems,
            desktopRailDots,
            responsiveStages,
            responsiveVisuals,
            responsiveCapabilities,
          ].flat(),
          { clearProps: "all" },
        );
      };

      media.add(
        {
          reduced: "(prefers-reduced-motion: reduce)",
          desktop: "(min-width: 68.75em) and (prefers-reduced-motion: no-preference)",
          tablet: "(min-width: 43.75em) and (max-width: 68.74875em) and (prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 43.74875em) and (prefers-reduced-motion: no-preference)",
        },
        (mediaContext) => {
          const conditions = mediaContext.conditions;
          if (!conditions || conditions.reduced) {
            showStatic();
            return;
          }

          if (conditions.mobile || conditions.tablet) {
            section.dataset.motionMode = conditions.tablet ? "tablet" : "mobile";
            gsap.set(responsiveStages, { y: 24 });
            gsap.set(responsiveVisuals, { opacity: 0.22 });

            // A fade of `--lit` names its start: set beforehand, it was lost when the page was measured again.
            const responsiveTimeline = gsap.timeline({ defaults: { ease: "none" } });
            responsiveTimeline
              .fromTo(header, { "--lit": 0, y: 22 }, { "--lit": 1, y: 0, duration: 0.16 }, 0)
              .to(responsiveStages[0], { y: 0, duration: 0.18 }, 0.08)
              .to(responsiveVisuals[0], { opacity: 1, duration: 0.2 }, 0.08)
              .fromTo(responsiveCapabilities[0], { "--lit": 0 }, { "--lit": 1, duration: 0.16 }, 0.1)
              .to(responsiveStages[1], { y: 0, duration: 0.2 }, 0.36)
              .to(responsiveVisuals[1], { opacity: 1, duration: 0.22 }, 0.36)
              .fromTo(responsiveCapabilities[1], { "--lit": 0 }, { "--lit": 1, duration: 0.16 }, 0.39)
              .to(responsiveStages[2], { y: 0, duration: 0.2 }, 0.66)
              .to(responsiveVisuals[2], { opacity: 1, duration: 0.22 }, 0.66)
              .fromTo(responsiveCapabilities[2], { "--lit": 0 }, { "--lit": 1, duration: 0.16 }, 0.69);

            const trigger = ScrollTrigger.create({
              trigger: section,
              start: "top 82%",
              end: "bottom bottom",
              animation: responsiveTimeline,
              scrub: 0.35,
              refreshPriority: -1,
              invalidateOnRefresh: true,
            });
            sectionTrigger = trigger;

            return () => {
              if (sectionTrigger === trigger) sectionTrigger = null;
              trigger.kill();
              responsiveTimeline.kill();
            };
          }

          section.dataset.motionMode = "desktop";
          gsap.set(spatialLayers, { opacity: 0.3 });
          gsap.set(spatialLayers[0], { y: -34 });
          gsap.set(spatialLayers[2], { y: 34 });
          gsap.set(connector, { opacity: 0.15 });
          gsap.set(data, { opacity: 0.14 });
          gsap.set(dataRows, { opacity: 0.15, x: -12 });
          gsap.set(streams, { strokeDasharray: 260, strokeDashoffset: 260 });
          gsap.set(model, { opacity: 0.12 });
          gsap.set(modelEdges, { opacity: 0 });
          gsap.set(modelNodes, { opacity: 0 });
          gsap.set(systemArrow, { opacity: 0.12 });
          gsap.set(system, { opacity: 0.12 });
          gsap.set(systemControls, { opacity: 0.15 });
          gsap.set(desktopRailDots, { scale: 0.68, transformOrigin: "center center" });

          // A fade of `--lit` names its start: set beforehand, it was lost when the page was measured again.
          const timeline = gsap.timeline({ defaults: { ease: "none" } });
          timeline
            .fromTo(header, { "--lit": 0, y: 30 }, { "--lit": 1, y: 0, duration: 0.15 }, 0)
            .to(spatialLayers, { opacity: 1, y: 0, duration: 0.2, stagger: 0.025 }, 0.04)
            .fromTo(desktopRailItems[0], { "--lit": 0 }, { "--lit": 1, duration: 0.12 }, 0.06)
            .to(desktopRailDots[0], { scale: 1, duration: 0.12 }, 0.08)
            .to(connector, { opacity: 1, duration: 0.12 }, 0.22)
            .to(data, { opacity: 1, duration: 0.2 }, 0.25)
            .fromTo(desktopRailItems[1], { "--lit": 0 }, { "--lit": 1, duration: 0.14 }, 0.27)
            .to(desktopRailDots[1], { scale: 1, duration: 0.14 }, 0.29)
            .to(dataRows, { opacity: 1, x: 0, duration: 0.16, stagger: 0.018 }, 0.3)
            .to(streams, { strokeDashoffset: 0, duration: 0.22, stagger: 0.012 }, 0.38)
            .to(model, { opacity: 1, duration: 0.2 }, 0.44)
            .to(modelNodes, { opacity: 1, duration: 0.17, stagger: 0.016 }, 0.46)
            .to(modelEdges, { opacity: 1, duration: 0.18, stagger: 0.012 }, 0.48)
            .to(systemArrow, { opacity: 1, duration: 0.12 }, 0.67)
            .to(system, { opacity: 1, duration: 0.21 }, 0.7)
            .to(systemControls, { opacity: 1, duration: 0.13, stagger: 0.01 }, 0.73)
            .fromTo(desktopRailItems[2], { "--lit": 0 }, { "--lit": 1, duration: 0.12 }, 0.75)
            .to(desktopRailDots[2], { scale: 1, duration: 0.12 }, 0.77);

          // The section's frame is held in the window for a short stretch (see the stylesheet). The last
          // stage is built in the first half of that hold, and the finished diagram rests for the second:
          // ending with the hold, it was complete only as the page moved on.
          const trigger = ScrollTrigger.create({
            trigger: section,
            start: "top 82%",
            end: () => `top top-=${Math.round(Math.max(0, section.offsetHeight - window.innerHeight) / 2)}`,
            animation: timeline,
            scrub: 0.45,
            refreshPriority: -1,
            invalidateOnRefresh: true,
          });
          sectionTrigger = trigger;

          return () => {
            if (sectionTrigger === trigger) sectionTrigger = null;
            trigger.kill();
            timeline.kill();
          };
        },
      );
      }, section);

      document.fonts.ready.then(() => {
        if (!active || !sectionTrigger) return;
        sectionTrigger.refresh();
        sectionTrigger.update();
      });

      const hero = document.getElementById("hero");
      if (hero) {
        let firstFrame = 0;
        let secondFrame = 0;
        const observer = new MutationObserver(() => {
          if (hero.dataset.motionMode === "pending") return;
          observer.disconnect();
          firstFrame = window.requestAnimationFrame(() => {
            secondFrame = window.requestAnimationFrame(() => {
              if (!active || !sectionTrigger) return;
              sectionTrigger.refresh();
              sectionTrigger.update();
            });
          });
        });

        if (hero.dataset.motionMode === "pending") {
          observer.observe(hero, { attributes: true, attributeFilter: ["data-motion-mode"] });
        } else {
          firstFrame = window.requestAnimationFrame(() => {
            secondFrame = window.requestAnimationFrame(() => {
              if (!active || !sectionTrigger) return;
              sectionTrigger.refresh();
              sectionTrigger.update();
            });
          });
        }

        disposeLayoutSync = () => {
          observer.disconnect();
          window.cancelAnimationFrame(firstFrame);
          window.cancelAnimationFrame(secondFrame);
        };
      }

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
      disposeLayoutSync();
      disposeAnimation();
    };
  }, [sectionRef]);
}
