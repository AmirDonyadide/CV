import { stateLayouts, mobileOverviewLayouts, type VisualStateKey } from "./hero.geometry";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import type { ScrollTrigger as ScrollTriggerInstance } from "gsap/ScrollTrigger";
import { gsap, loadScrollGsap, ScrollTrigger } from "../../motion/loadGsap";
import { REDUCED_MOTION_QUERY } from "../../motion/layoutMode";
import { historyMethodForHash } from "../../motion/scrollMemory";
import type { HeroNavigationTarget } from "./hero.types";

interface UseHeroTimelineOptions {
  sectionRef: React.RefObject<HTMLElement | null>;
  viewportRef: React.RefObject<HTMLDivElement | null>;
}

interface NavigatorWithConnection extends Navigator {
  connection?: {
    saveData?: boolean;
  };
}

interface KillableTween {
  kill: () => void;
}

const layerSelectors = {
  coordinate: "[data-layer='coordinate']",
  points: "[data-layer='points']",
  grid: "[data-layer='grid']",
  layers: "[data-layer='layers']",
  data: "[data-layer='data']",
  model: "[data-layer='model']",
  system: "[data-layer='system']",
  arrows: "[data-layer='arrows']",
  mobileArrows: "[data-layer='mobile-arrows']",
} as const;

const STATE_HOLD = 0.26;
// The first symbol is on screen before any scroll, so it needs little rest of its own: the first
// notch of a wheel already moves it. The overview that ends the sequence is what the whole
// sequence leads to. It rests while the stage is still pinned, long enough for the scrubbed
// playhead to arrive and for the row to be read before the page lets it go.
const OPENING_HOLD = 0.1;
const CLOSING_HOLD = 0.6;
const HANDOFF_DURATION = 0.78;
const OVERVIEW_MOVE_DURATION = 0.72;
const OVERVIEW_ARROW_DURATION = 0.14;
const INCOMING_OFFSET = 64;
const MOBILE_HISTORY_CENTER = 620;
const MOBILE_EXIT_CENTER = 260;
const MOBILE_OVERVIEW_STAGE_SCALE = 0.88;

function commitHash(hash: string) {
  const nextHash = `#${hash}`;
  if (historyMethodForHash(window.location.hash, nextHash) === "push") {
    window.history.pushState(null, "", nextHash);
  } else {
    window.history.replaceState(window.history.state, "", nextHash);
  }
}

// After a resize a visitor inside the sequence stays at the state they were at. One who has left
// it is kept where they are by the page (see placeKeeper), not brought back to the sequence's end.
const insideSequence = (progress: number) => progress > 0 && progress < 1;

const scaleTransform = ([x, y]: readonly [number, number], scale: number) =>
  `translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})`;

export function useHeroTimeline({ sectionRef, viewportRef }: UseHeroTimelineOptions) {
  const triggerRef = useRef<ScrollTriggerInstance | null>(null);
  const navigationTweenRef = useRef<KillableTween | null>(null);
  const navigationRequestRef = useRef(0);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    if (!section || !viewport) return;

    let active = true;
    let disposeAnimation = () => {};
    const saveData = Boolean((navigator as NavigatorWithConnection).connection?.saveData);

    const completeCoordinateIntro = () => {
      section.dataset.coordinateIntro = "complete";
    };
    const handleScrollIntent = () => {
      completeCoordinateIntro();
    };
    const handleScrollKey = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) {
        completeCoordinateIntro();
      }
    };

    window.addEventListener("wheel", handleScrollIntent, { passive: true });
    window.addEventListener("touchstart", handleScrollIntent, { passive: true });
    window.addEventListener("keydown", handleScrollKey);

    const activate = () => {
      if (!active) return;

      // Listened to before GSAP's own queries are made, so that it is told first: once GSAP has
      // taken the sequence apart, its progress can no longer be read.
      const motionPreference = window.matchMedia(REDUCED_MOTION_QUERY);
      const matchMedia = gsap.matchMedia();
      let preservedResponsiveProgress: number | null = null;
      let preservedAt = 0;
      let responsiveRestoreFrame: number | undefined;
      const captureResponsiveProgress = () => {
        const trigger = triggerRef.current;
        if (!trigger) return;
        preservedResponsiveProgress = trigger.progress;
        preservedAt = window.performance.now();
      };
      // A resize can have the whole page measured again without this sequence being rebuilt (another
      // section changed its layout), which leaves the page at its top. The state is put back then too:
      // only from the top, where that measurement leaves the page, and only just after the resize.
      // Anywhere else the page has been taken to since (a returning visitor's place, the visitor's own scroll).
      const restoreAfterRefresh = () => {
        const trigger = triggerRef.current;
        const progress = preservedResponsiveProgress;
        if (!trigger || progress === null || !insideSequence(progress) || window.performance.now() - preservedAt > 1500) return;
        if (window.scrollY > 1) return;
        const scroll = trigger.start + progress * (trigger.end - trigger.start);
        if (!Number.isFinite(scroll) || Math.abs(window.scrollY - scroll) <= 2) return;
        ScrollTrigger.getScrollFunc(window)(scroll);
        ScrollTrigger.update();
      };
      window.addEventListener("resize", captureResponsiveProgress, { capture: true });
      motionPreference.addEventListener("change", captureResponsiveProgress);
      ScrollTrigger.addEventListener("refresh", restoreAfterRefresh);
      const context = gsap.context(() => {
        const select = gsap.utils.selector(section);
        const stageShell = select("[data-stage-shell]");
        const labels = select("[data-state-label]");
        const points = select("[data-point]");
        const gridLines = select("[data-grid-line]");
        const vectorPaths = select("[data-vector-path]");
        const rasterCells = select("[data-raster-cell]");
        const dataRows = select("[data-data-row]");
        const modelEdges = select("[data-model-edge]");
        const modelNodes = select("[data-model-node]");
        const layers: Record<keyof typeof layerSelectors, Element[]> = {
          coordinate: select(layerSelectors.coordinate),
          points: select(layerSelectors.points),
          grid: select(layerSelectors.grid),
          layers: select(layerSelectors.layers),
          data: select(layerSelectors.data),
          model: select(layerSelectors.model),
          system: select(layerSelectors.system),
          arrows: select(layerSelectors.arrows),
          mobileArrows: select(layerSelectors.mobileArrows),
        };
        const artwork: Record<VisualStateKey, Element[]> = {
          coordinate: select("[data-state-artwork='coordinate']"),
          points: select("[data-state-artwork='points']"),
          grid: select("[data-state-artwork='grid']"),
          layers: select("[data-state-artwork='layers']"),
          data: select("[data-state-artwork='data']"),
          model: select("[data-state-artwork='model']"),
          system: select("[data-state-artwork='system']"),
        };
        const visualLayers = stateLayouts.flatMap(({ key }) => layers[key]);
        const artworkLayers = stateLayouts.flatMap(({ key }) => artwork[key]);
        const internalArtwork = [points, gridLines, vectorPaths, rasterCells, dataRows, modelEdges, modelNodes].flat();

        const showStaticFinal = () => {
          const isMobileViewport = window.matchMedia("(max-width: 47.99875em)").matches;
          const isTabletViewport = window.matchMedia("(min-width: 48em) and (max-width: 74.99875em)").matches;
          section.dataset.motionMode = "static";
          completeCoordinateIntro();
          gsap.set(
            [...visualLayers, ...artworkLayers, ...layers.arrows, ...layers.mobileArrows, ...internalArtwork, ...stageShell],
            { clearProps: "all" },
          );
          stateLayouts.forEach((state) => {
            const overview = isMobileViewport
              ? mobileOverviewLayouts[state.key]
              : {
                  x: state.overviewX,
                  y: stateLayouts[0].origin[1] - state.origin[1],
                  scale: state.overviewScale,
                  opacity: state.overviewOpacity,
                };
            gsap.set(layers[state.key], { x: overview.x, y: overview.y, autoAlpha: overview.opacity });
            gsap.set(artwork[state.key], {
              attr: { transform: scaleTransform(state.origin, overview.scale) },
            });
          });
          gsap.set(stageShell, {
            scale: isMobileViewport ? MOBILE_OVERVIEW_STAGE_SCALE : isTabletViewport ? 0.92 : 1,
            transformOrigin: "center center",
          });
          gsap.set(layers.arrows, { autoAlpha: isMobileViewport ? 0 : 0.44 });
          gsap.set(layers.mobileArrows, { autoAlpha: isMobileViewport ? 0.5 : 0 });
          gsap.set(labels, { autoAlpha: 0, scale: 0.8, clearProps: "transformOrigin" });
          gsap.set(labels.at(-1) ?? [], { autoAlpha: 1, scale: 1 });
        };

        matchMedia.add(
          {
            reduced: "(prefers-reduced-motion: reduce)",
            short: "(max-height: 34.99875em)",
            desktop: "(min-width: 75em) and (min-height: 40.625em) and (prefers-reduced-motion: no-preference)",
            compactDesktop: "(min-width: 75em) and (min-height: 35em) and (max-height: 40.62375em) and (prefers-reduced-motion: no-preference)",
            tablet: "(min-width: 48em) and (max-width: 74.99875em) and (min-height: 35em) and (prefers-reduced-motion: no-preference)",
            mobile: "(max-width: 47.99875em) and (min-height: 35em) and (prefers-reduced-motion: no-preference)",
          },
          (mediaContext) => {
            const conditions = mediaContext.conditions;
            if (!conditions || conditions.reduced || conditions.short || saveData) {
              showStaticFinal();
              // The sequence has become one still picture of a single window's height. A visitor who was
              // inside it stays with it: at the same offset they would now be sections further down.
              if (preservedResponsiveProgress !== null && insideSequence(preservedResponsiveProgress)) {
                if (responsiveRestoreFrame !== undefined) window.cancelAnimationFrame(responsiveRestoreFrame);
                responsiveRestoreFrame = window.requestAnimationFrame(() => {
                  if (triggerRef.current === null) window.scrollTo({ top: section.offsetTop, behavior: "auto" });
                });
              }
              preservedResponsiveProgress = null;
              return;
            }

            const isDesktop = Boolean(conditions.desktop);
            const isCompactDesktop = Boolean(conditions.compactDesktop);
            const isTablet = Boolean(conditions.tablet);
            const isMobile = Boolean(conditions.mobile);
            const distanceFactor = isDesktop ? 3.6 : isCompactDesktop ? 1.8 : isTablet ? 2.35 : 1.25;
            // On a tablet the active artwork is 1.45 times larger, so the system
            // window starts further right to clear the earlier symbols.
            const systemActiveX = isMobile ? -556 : isTablet ? -296 : stateLayouts.at(-1)?.activeX ?? -376;
            const activeScaleMultiplier = isMobile ? 1.42 : isTablet ? 1.45 : 1;
            const overviewStageScale = isMobile ? MOBILE_OVERVIEW_STAGE_SCALE : isTablet ? 0.92 : 1;
            section.dataset.motionMode = isDesktop || isCompactDesktop ? "desktop" : isTablet ? "tablet" : "mobile";

            gsap.set(visualLayers, { autoAlpha: 0, x: 0, y: 0 });
            stateLayouts.forEach((state, index) => {
              const activeX = state.key === "system" ? systemActiveX : state.activeX;
              const activeScale = state.activeScale * activeScaleMultiplier;
              gsap.set(layers[state.key], {
                x: index === 0 ? activeX : activeX + INCOMING_OFFSET,
              });
              gsap.set(artwork[state.key], {
                attr: { transform: scaleTransform(state.origin, index === 0 ? activeScale : activeScale * 0.8) },
              });
            });
            gsap.set(layers.coordinate, { autoAlpha: 1 });
            gsap.set(layers.arrows, { autoAlpha: 0 });
            gsap.set(layers.mobileArrows, { autoAlpha: 0 });
            gsap.set(stageShell, { x: 0, y: 0, xPercent: 0, yPercent: 0, scale: 1, transformOrigin: "center center" });
            gsap.set(points, { autoAlpha: 0, scale: 0.2, transformOrigin: "center center" });
            gsap.set(gridLines, { strokeDasharray: 220, strokeDashoffset: 220 });
            gsap.set(vectorPaths, { strokeDasharray: 420, strokeDashoffset: 420 });
            gsap.set(rasterCells, { autoAlpha: 0, scale: 0.35, transformOrigin: "center center" });
            gsap.set(dataRows, { autoAlpha: 0, x: -16 });
            gsap.set(modelEdges, { strokeDasharray: 160, strokeDashoffset: 160 });
            gsap.set(modelNodes, { autoAlpha: 0 });
            gsap.set(labels, { autoAlpha: 0, scale: 0.8, transformOrigin: "right center" });
            gsap.set(labels[0], { autoAlpha: 1, scale: 1 });

            const timeline = gsap.timeline({ defaults: { ease: "none" } });

            const revealArtwork = (key: VisualStateKey, at: number) => {
              switch (key) {
                case "points":
                  timeline.to(points, { autoAlpha: 0.82, scale: 1, duration: 0.34, stagger: { each: 0.003, from: "center" } }, at);
                  break;
                case "grid":
                  timeline.to(gridLines, { strokeDashoffset: 0, duration: 0.36, stagger: 0.003 }, at);
                  break;
                case "layers":
                  timeline
                    .to(vectorPaths, { strokeDashoffset: 0, duration: 0.36, stagger: 0.018 }, at)
                    .to(rasterCells, { autoAlpha: 0.68, scale: 1, duration: 0.3, stagger: 0.006 }, at + 0.08);
                  break;
                case "data":
                  timeline.to(dataRows, { autoAlpha: 1, x: 0, duration: 0.32, stagger: 0.018 }, at);
                  break;
                case "model":
                  timeline
                    .to(modelNodes, { autoAlpha: 1, duration: 0.28, stagger: 0.012 }, at)
                    .to(modelEdges, { strokeDashoffset: 0, duration: 0.34, stagger: 0.006 }, at + 0.08);
                  break;
                default:
                  break;
              }
            };

            timeline.addLabel("state-01", 0).to({}, { duration: OPENING_HOLD }, 0);
            let cursor = OPENING_HOLD;

            stateLayouts.slice(0, -1).forEach((outgoingState, index) => {
              const incomingState = stateLayouts[index + 1];
              const incomingX = incomingState.key === "system" ? systemActiveX : incomingState.activeX;
              const incomingScale = incomingState.activeScale * activeScaleMultiplier;
              const historyX = isMobile
                ? MOBILE_HISTORY_CENTER - outgoingState.origin[0]
                : outgoingState.historyX;
              // On a phone the system window is as wide as the screen, so the
              // previous symbol leaves instead of staying behind it.
              const historyOpacity = isMobile
                ? incomingState.key === "system" ? 0 : Math.min(outgoingState.historyOpacity, 0.36)
                : outgoingState.historyOpacity;
              const incomingStart = cursor + 0.32;

              timeline.addLabel(`handoff-${String(index + 1).padStart(2, "0")}-${String(index + 2).padStart(2, "0")}`, cursor);
              timeline
                .to(
                  layers[outgoingState.key],
                  {
                    x: historyX,
                    autoAlpha: historyOpacity,
                    duration: 0.52,
                  },
                  cursor,
                )
                .to(
                  artwork[outgoingState.key],
                  { attr: { transform: scaleTransform(outgoingState.origin, outgoingState.historyScale) }, duration: 0.52 },
                  cursor,
                )
                .to(labels[index], { autoAlpha: 0, scale: 0.7, duration: 0.1 }, cursor + 0.24)
                .to(
                  layers[incomingState.key],
                  {
                    x: incomingX,
                    autoAlpha: 1,
                    duration: 0.46,
                  },
                  incomingStart,
                )
                .to(
                  artwork[incomingState.key],
                  { attr: { transform: scaleTransform(incomingState.origin, incomingScale) }, duration: 0.46 },
                  incomingStart,
                )
                .to(labels[index + 1], { autoAlpha: 1, scale: 1, duration: 0.1 }, incomingStart + 0.04);

              revealArtwork(incomingState.key, incomingStart + 0.02);

              if (isMobile && index > 0) {
                const olderState = stateLayouts[index - 1];
                timeline.to(
                  layers[olderState.key],
                  {
                    x: MOBILE_EXIT_CENTER - olderState.origin[0],
                    autoAlpha: 0,
                    duration: 0.28,
                  },
                  cursor,
                );
              }

              timeline.addLabel(`state-${String(index + 2).padStart(2, "0")}`, cursor + HANDOFF_DURATION);
              cursor += HANDOFF_DURATION + STATE_HOLD;
            });

            const overviewStart = cursor + 0.08;
            timeline.addLabel("overview", overviewStart);
            stateLayouts.forEach((state) => {
              const overview = isMobile
                ? mobileOverviewLayouts[state.key]
                : {
                    x: state.overviewX,
                    y: stateLayouts[0].origin[1] - state.origin[1],
                    scale: state.overviewScale,
                    opacity: state.overviewOpacity,
                  };
              timeline.to(
                layers[state.key],
                {
                  x: overview.x,
                  y: overview.y,
                  autoAlpha: overview.opacity,
                  duration: OVERVIEW_MOVE_DURATION,
                },
                overviewStart,
              );
              timeline.to(
                artwork[state.key],
                { attr: { transform: scaleTransform(state.origin, overview.scale) }, duration: OVERVIEW_MOVE_DURATION },
                overviewStart,
              );
            });
            timeline
              .to(labels[6], { autoAlpha: 0, scale: 0.7, duration: 0.1 }, overviewStart + 0.2)
              .to(labels[7], { autoAlpha: 1, scale: 1, duration: 0.1 }, overviewStart + 0.32)
              // Connectors use the final overview anchors: reveal only once the
              // artwork has reached those anchors, including when scrubbing back.
              .to(layers.arrows, { autoAlpha: isMobile ? 0 : 0.44, duration: OVERVIEW_ARROW_DURATION }, overviewStart + OVERVIEW_MOVE_DURATION)
              .to(layers.mobileArrows, { autoAlpha: isMobile ? 0.5 : 0, duration: OVERVIEW_ARROW_DURATION }, overviewStart + OVERVIEW_MOVE_DURATION)
              .to(stageShell, { scale: overviewStageScale, duration: OVERVIEW_MOVE_DURATION }, overviewStart)
              .to({}, { duration: CLOSING_HOLD }, overviewStart + OVERVIEW_MOVE_DURATION + OVERVIEW_ARROW_DURATION);

            const trigger = ScrollTrigger.create({
              trigger: section,
              start: "top top",
              end: () => `+=${Math.round(window.innerHeight * distanceFactor)}`,
              animation: timeline,
              pin: viewport,
              pinSpacing: true,
              scrub: isDesktop ? 0.65 : isCompactDesktop ? 0.5 : 0.4,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                if (self.progress > 0.001) completeCoordinateIntro();
              },
            });
            triggerRef.current = trigger;
            if (preservedResponsiveProgress !== null) {
              trigger.refresh();
              const restoredScroll = trigger.start
                + preservedResponsiveProgress * (trigger.end - trigger.start);
              const inside = insideSequence(preservedResponsiveProgress);
              preservedResponsiveProgress = null;
              if (inside && Number.isFinite(restoredScroll)) {
                if (responsiveRestoreFrame !== undefined) {
                  window.cancelAnimationFrame(responsiveRestoreFrame);
                }
                responsiveRestoreFrame = window.requestAnimationFrame(() => {
                  if (triggerRef.current !== trigger) return;
                  ScrollTrigger.getScrollFunc(window)(restoredScroll);
                  ScrollTrigger.update();
                });
              }
            }
            ScrollTrigger.update();
            if (trigger.progress > 0.001) completeCoordinateIntro();

            return () => {
              if (triggerRef.current === trigger) {
                preservedResponsiveProgress ??= trigger.progress;
                triggerRef.current = null;
              }
              timeline.kill();
            };
          },
        );
      }, section);

      document.fonts.ready.then(() => {
        if (active) ScrollTrigger.refresh();
      });

      disposeAnimation = () => {
        triggerRef.current = null;
        if (responsiveRestoreFrame !== undefined) window.cancelAnimationFrame(responsiveRestoreFrame);
        window.removeEventListener("resize", captureResponsiveProgress, { capture: true });
        motionPreference.removeEventListener("change", captureResponsiveProgress);
        ScrollTrigger.removeEventListener("refresh", restoreAfterRefresh);
        matchMedia.revert();
        context.revert();
      };
    };

    const staticExperienceRequested = window.matchMedia("(prefers-reduced-motion: reduce), (max-height: 34.99875em)").matches || saveData;

    if (staticExperienceRequested) {
      section.dataset.motionMode = "static";
      completeCoordinateIntro();
    }
    activate();

    return () => {
      active = false;
      window.removeEventListener("wheel", handleScrollIntent);
      window.removeEventListener("touchstart", handleScrollIntent);
      window.removeEventListener("keydown", handleScrollKey);
      disposeAnimation();
    };
  }, [sectionRef, viewportRef]);

  useEffect(() => () => {
    navigationRequestRef.current += 1;
    navigationTweenRef.current?.kill();
    navigationTweenRef.current = null;
  }, []);

  const focusDestination = useCallback((hash: string) => {
    const target = document.getElementById(hash);
    const destinationHeading = target?.matches("h1, h2")
      ? target
      : target?.querySelector<HTMLElement>("h1, h2") ?? target;
    const focusTarget = destinationHeading ?? document.getElementById("hero-title");
    if (!focusTarget) return;
    if (!focusTarget.hasAttribute("tabindex")) focusTarget.tabIndex = -1;
    focusTarget.focus({ preventScroll: true });
  }, []);

  const skipIntro = useCallback((hash = "hero-title") => {
    navigationRequestRef.current += 1;
    navigationTweenRef.current?.kill();
    navigationTweenRef.current = null;
    const trigger = triggerRef.current;
    const isIdentityRequest = hash === "hero-title";
    if (!trigger && sectionRef.current) {
      sectionRef.current.dataset.motionMode = "static";
    }
    const requestedTarget = document.getElementById(hash);
    // Commit before jumping so the outgoing history entry keeps its own scroll position.
    commitHash(hash);
    if (isIdentityRequest && trigger) {
      window.scrollTo({ top: trigger.end - 1, behavior: "auto" });
    } else if (requestedTarget) {
      requestedTarget.scrollIntoView({ block: "start", behavior: "auto" });
    } else {
      window.scrollTo({
        top: trigger ? trigger.end - 1 : sectionRef.current?.offsetTop ?? 0,
        behavior: "auto",
      });
    }
    window.requestAnimationFrame(() => focusDestination(hash));
    window.setTimeout(() => focusDestination(hash), 50);
  }, [focusDestination, sectionRef]);

  const navigateTo = useCallback((hash: HeroNavigationTarget) => {
    const section = sectionRef.current;
    const trigger = triggerRef.current;
    const target = document.getElementById(hash);
    if (!target) return;

    if (!trigger && section) {
      section.dataset.motionMode = "static";
    }

    navigationRequestRef.current += 1;
    const requestId = navigationRequestRef.current;
    navigationTweenRef.current?.kill();
    navigationTweenRef.current = null;

    const targetTop = hash === "hero"
      ? trigger?.start ?? section?.offsetTop ?? 0
      : target.getBoundingClientRect().top + window.scrollY;
    const distance = Math.abs(targetTop - window.scrollY);
    const saveData = Boolean((navigator as NavigatorWithConnection).connection?.saveData);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    commitHash(hash);

    if (reduceMotion || saveData || distance < 2) {
      window.scrollTo({ top: targetTop, behavior: "auto" });
      window.requestAnimationFrame(() => focusDestination(hash));
      return;
    }

    const duration = Math.min(1.45, Math.max(0.72, 0.72 + distance / 7500));

    void loadScrollGsap()
      .then(({ gsap: scrollGsap }) => {
        if (requestId !== navigationRequestRef.current) return;

        navigationTweenRef.current = scrollGsap.to(window, {
          scrollTo: { y: targetTop, autoKill: true },
          duration,
          ease: "power2.inOut",
          overwrite: "auto",
          onComplete: () => {
            if (requestId !== navigationRequestRef.current) return;
            navigationTweenRef.current = null;
            focusDestination(hash);
          },
          onInterrupt: () => {
            if (requestId === navigationRequestRef.current) {
              navigationTweenRef.current = null;
            }
          },
        });
      })
      .catch(() => {
        if (requestId !== navigationRequestRef.current) return;
        window.scrollTo({ top: targetTop, behavior: "smooth" });
        window.setTimeout(() => focusDestination(hash), duration * 1000 + 100);
      });
  }, [focusDestination, sectionRef]);

  return { navigateTo, skipIntro };
}
