import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import type { ScrollTrigger as ScrollTriggerInstance } from "gsap/ScrollTrigger";
import { gsap, ScrollTrigger } from "../../motion/loadGsap";
import { REDUCED_MOTION_QUERY } from "../../motion/layoutMode";
import { historyMethodForHash } from "../../motion/scrollMemory";
import { sectionRequests } from "../../motion/sectionRequests";
import { collectNodes, paintFrame } from "../../scenes/paint";
import { heroModel, phaseAt } from "./hero.model";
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

/** Windows lower than this, in em, show the finished scene beside the name: there is no height to tell a story in. */
const SHORT_WINDOW_QUERY = "(max-height: 34.99875em)";

/**
 * How far the page scrolls while the hero is held, in heights of the window. The whole story is one
 * short move, so it takes a little more than one window on a desk and one on a phone.
 */
const PINNED_WINDOWS = { desktop: 1.4, compactDesktop: 1.4, tablet: 1.2, mobile: 1.05 } as const;
/**
 * The share of that way on which the scene is complete and rests. It has to be longer than what the
 * page scrolls while the picture catches up, so the route is always seen whole before it leaves.
 */
const CLOSING_HOLD = 0.13;
/** Seconds the picture takes to catch up with the page: it joins the steps of a mouse wheel into one move. */
const CATCH_UP = 0.28;

/** How often a jump to a section may set out again if the section has moved while the page was on its way. */
const LEGS = 3;

const savesData = () => Boolean((navigator as NavigatorWithConnection).connection?.saveData);

/** True where the scene does not move: reduced motion, a very low window, or a visitor who saves data. */
export const heroStandsStill = () => window.matchMedia(`${REDUCED_MOTION_QUERY}, ${SHORT_WINDOW_QUERY}`).matches || savesData();

/** Gives the page the address of a section. Returns whether that made a new entry in the history. */
function commitHash(hash: string, replacesEntry: boolean) {
  const nextHash = `#${hash}`;
  const isNew = !replacesEntry && historyMethodForHash(window.location.hash, nextHash) === "push";
  if (isNew) window.history.pushState(null, "", nextHash);
  else window.history.replaceState(window.history.state, "", nextHash);
  return isNew;
}

// After a resize a visitor inside the sequence stays at the state they were at. One who has left
// it is kept where they are by the page (see placeKeeper), not brought back to the sequence's end.
const insideSequence = (progress: number) => progress > 0 && progress < 1;

/** Where the visitor is in the hero: the progress of the sequence and, behind its end, how far they have scrolled on. */
interface HeroPlace {
  readonly progress: number;
  readonly past: number;
  readonly scrollY: number;
}
/** Up to here behind the sequence's end the hero still fills the window, so its place is the visitor's place. */
const STILL_HERE = 0.25;
const inTheHero = ({ progress, past }: HeroPlace) => insideSequence(progress) || (progress === 1 && past < window.innerHeight * STILL_HERE);
const scrollFor = ({ progress, past }: HeroPlace, { start, end }: ScrollTriggerInstance) => start + progress * (end - start) + past;

export function useHeroTimeline({ sectionRef, viewportRef }: UseHeroTimelineOptions) {
  const triggerRef = useRef<ScrollTriggerInstance | null>(null);
  const navigationTweenRef = useRef<KillableTween | null>(null);
  const navigationRequestRef = useRef(0);
  /** The section that is waited for, and where the page stood when it was asked for. */
  const askedRef = useRef<{ hash: string; scrollY: number; ownsEntry: boolean } | null>(null);
  /** The history entry the page stands at was made for the last request, not by the visitor's way here. */
  const ownsEntryRef = useRef(false);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    if (!section || !viewport) return;

    let active = true;
    let disposeAnimation = () => {};
    const saveData = savesData();

    // The cue to scroll goes with the first sign that the visitor does.
    const dismissScrollCue = () => {
      section.dataset.scrollCue = "done";
    };
    const handleScrollKey = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) dismissScrollCue();
    };

    window.addEventListener("wheel", dismissScrollCue, { passive: true });
    window.addEventListener("touchstart", dismissScrollCue, { passive: true });
    window.addEventListener("keydown", handleScrollKey);

    // Paints the scene at a progress: only the values that changed are written, straight to their nodes.
    const nodes = collectNodes(section);
    const written = new Map<string, string>();
    let phase = Number(section.dataset.phase);
    const paint = (progress: number) => {
      paintFrame(nodes, written, heroModel(progress));
      const next = phaseAt(progress);
      if (next === phase) return;
      phase = next;
      section.dataset.phase = String(next);
    };

    const activate = () => {
      if (!active) return;

      // Listened to before GSAP's own queries are made, so that it is told first: once GSAP has
      // taken the sequence apart, its progress can no longer be read.
      const motionPreference = window.matchMedia(REDUCED_MOTION_QUERY);
      const matchMedia = gsap.matchMedia();
      let preserved: HeroPlace | null = null;
      let preservedAt = 0;
      let responsiveRestoreFrame: number | undefined;
      const captureResponsiveProgress = () => {
        keepFocus();
        const trigger = triggerRef.current;
        if (!trigger) return;
        preserved = { progress: trigger.progress, past: Math.max(0, window.scrollY - trigger.end), scrollY: window.scrollY };
        preservedAt = window.performance.now();
      };
      // To measure the page, GSAP takes the pinned part out of it for a moment, and what is focused in
      // there loses the focus. It gets it back, unless the focus has gone somewhere else since.
      let focused: HTMLElement | null = null;
      const keepFocus = () => {
        if (document.activeElement instanceof HTMLElement && viewport.contains(document.activeElement)) focused = document.activeElement;
      };
      const returnFocus = () => {
        if (focused?.isConnected && (!document.activeElement || document.activeElement === document.body)) focused.focus({ preventScroll: true });
        focused = null;
      };
      // A resize can have the whole page measured again without this sequence being rebuilt: a tablet that
      // is turned keeps its layout but not its height, and another section's new layout leaves the page at
      // its top. The state is put back then too, but only just after the resize and only from the top or
      // from the offset the visitor had. Anywhere else the page has been taken to since (a returning
      // visitor's place, the visitor's own scroll).
      const restoreAfterRefresh = () => {
        returnFocus();
        const trigger = triggerRef.current;
        if (!trigger || !preserved || !inTheHero(preserved) || window.performance.now() - preservedAt > 1500) return;
        if (window.scrollY > 1 && Math.abs(window.scrollY - preserved.scrollY) > 1) return;
        const scroll = scrollFor(preserved, trigger);
        if (!Number.isFinite(scroll) || Math.abs(window.scrollY - scroll) <= 2) return;
        ScrollTrigger.getScrollFunc(window)(scroll);
        ScrollTrigger.update();
      };
      window.addEventListener("resize", captureResponsiveProgress, { capture: true });
      motionPreference.addEventListener("change", captureResponsiveProgress);
      ScrollTrigger.addEventListener("refreshInit", keepFocus);
      ScrollTrigger.addEventListener("refresh", restoreAfterRefresh);
      const context = gsap.context(() => {
        const showStill = () => {
          section.dataset.motionMode = "static";
          dismissScrollCue();
          paint(1);
        };

        matchMedia.add(
          {
            reduced: REDUCED_MOTION_QUERY,
            short: SHORT_WINDOW_QUERY,
            desktop: "(min-width: 75em) and (min-height: 40.625em) and (prefers-reduced-motion: no-preference)",
            compactDesktop: "(min-width: 75em) and (min-height: 35em) and (max-height: 40.62375em) and (prefers-reduced-motion: no-preference)",
            tablet: "(min-width: 48em) and (max-width: 74.99875em) and (min-height: 35em) and (prefers-reduced-motion: no-preference)",
            mobile: "(max-width: 47.99875em) and (min-height: 35em) and (prefers-reduced-motion: no-preference)",
          },
          (mediaContext) => {
            const conditions = mediaContext.conditions;
            if (!conditions || conditions.reduced || conditions.short || saveData) {
              showStill();
              returnFocus();
              // The sequence has become one still picture of a single window's height. A visitor who was
              // inside it stays with it: at the same offset they would now be sections further down.
              if (preserved && inTheHero(preserved)) {
                const { past } = preserved;
                if (responsiveRestoreFrame !== undefined) window.cancelAnimationFrame(responsiveRestoreFrame);
                responsiveRestoreFrame = window.requestAnimationFrame(() => {
                  if (triggerRef.current === null) window.scrollTo({ top: section.offsetTop + past, behavior: "auto" });
                });
              }
              preserved = null;
              return;
            }

            const layout = conditions.desktop ? "desktop" : conditions.compactDesktop ? "compactDesktop" : conditions.tablet ? "tablet" : "mobile";
            section.dataset.motionMode = layout === "compactDesktop" ? "desktop" : layout;

            // One value runs through the whole story, and every part of the picture follows from it.
            const story = { progress: 0 };
            const timeline = gsap.timeline({ defaults: { ease: "none" } })
              .to(story, { progress: 1, duration: 1 - CLOSING_HOLD, onUpdate: () => paint(story.progress) })
              .to({}, { duration: CLOSING_HOLD });

            keepFocus();
            const trigger = ScrollTrigger.create({
              trigger: section,
              start: "top top",
              end: () => `+=${Math.round(window.innerHeight * PINNED_WINDOWS[layout])}`,
              animation: timeline,
              pin: viewport,
              pinSpacing: true,
              scrub: CATCH_UP,
              anticipatePin: 1,
              onUpdate: (self) => {
                if (self.progress > 0.001) dismissScrollCue();
              },
              // While the page is measured, GSAP moves the timeline without telling it: the picture is painted for where it stands.
              onRefresh: () => paint(story.progress),
              // Whoever leaves faster than the picture can follow leaves the finished one.
              onLeave: (self) => {
                self.getTween()?.progress(1);
              },
            });
            triggerRef.current = trigger;
            if (preserved) {
              trigger.refresh();
              const restoredScroll = scrollFor(preserved, trigger);
              const inside = inTheHero(preserved);
              preserved = null;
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
            paint(story.progress);
            returnFocus();
            if (trigger.progress > 0.001) dismissScrollCue();

            return () => {
              if (triggerRef.current === trigger) {
                preserved ??= { progress: trigger.progress, past: Math.max(0, window.scrollY - trigger.end), scrollY: window.scrollY };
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
        ScrollTrigger.removeEventListener("refreshInit", keepFocus);
        ScrollTrigger.removeEventListener("refresh", restoreAfterRefresh);
        matchMedia.revert();
        context.revert();
      };
    };

    activate();

    return () => {
      active = false;
      window.removeEventListener("wheel", dismissScrollCue);
      window.removeEventListener("touchstart", dismissScrollCue);
      window.removeEventListener("keydown", handleScrollKey);
      disposeAnimation();
    };
  }, [sectionRef, viewportRef]);

  useEffect(() => sectionRequests.listen(window, () => window.location.hash), []);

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

  /** Leaves everything that was under way, and gives the page the address of the place it goes to. */
  const setOut = useCallback((hash: string) => {
    const asked = askedRef.current;
    askedRef.current = null;
    sectionRequests.travel();
    navigationRequestRef.current += 1;
    navigationTweenRef.current?.kill();
    navigationTweenRef.current = null;
    // Commit before jumping so the outgoing history entry keeps its own scroll position. A section that was
    // asked for but never reached has nothing to return to: the next one takes its place in the history.
    const wasNeverReached = asked !== null && asked.ownsEntry && window.location.hash === `#${asked.hash}` && Math.abs(window.scrollY - asked.scrollY) <= 2;
    ownsEntryRef.current = commitHash(hash, wasNeverReached) || wasNeverReached;
    return navigationRequestRef.current;
  }, []);

  /** Goes on to a section once it exists (see sectionRequests.ts). */
  const waitForSection = useCallback((hash: string, arrive: () => void) => {
    const layout = () => `${window.innerWidth} ${window.innerHeight} ${sectionRef.current?.dataset.motionMode}`;
    const [askedAt, askedIn] = [window.scrollY, layout()];
    askedRef.current = { hash, scrollY: askedAt, ownsEntry: ownsEntryRef.current };
    sectionRequests.wait(() => {
      // Not every way to scroll sends an input the page can see. In the same layout, only the visitor moves the page.
      if (Math.abs(window.scrollY - askedAt) > 2 && layout() === askedIn) return;
      askedRef.current = null;
      arrive();
    });
  }, [sectionRef]);

  const skipIntro = useCallback((hash = "hero-title") => {
    const trigger = triggerRef.current;
    if (!trigger && sectionRef.current) {
      sectionRef.current.dataset.motionMode = "static";
    }
    const requestId = setOut(hash);
    const jump = () => {
      if (hash === "hero-title" && trigger) window.scrollTo({ top: trigger.end - 1, behavior: "auto" });
      else document.getElementById(hash)?.scrollIntoView({ block: "start", behavior: "auto" });
      const focus = () => {
        if (requestId === navigationRequestRef.current) focusDestination(hash);
      };
      window.requestAnimationFrame(focus);
      window.setTimeout(focus, 50);
    };
    if (document.getElementById(hash)) {
      jump();
      return;
    }
    // The intro is left at once, up to its end. The focus stays where it is until there is a heading for it.
    window.scrollTo({ top: trigger ? trigger.end - 1 : sectionRef.current?.offsetTop ?? 0, behavior: "auto" });
    waitForSection(hash, jump);
  }, [focusDestination, sectionRef, setOut, waitForSection]);

  const navigateTo = useCallback((hash: HeroNavigationTarget) => {
    const requestId = setOut(hash);
    const travel = (legs = LEGS) => {
      const section = sectionRef.current;
      const trigger = triggerRef.current;
      const target = document.getElementById(hash);
      if (!target) return;

      if (!trigger && section) {
        section.dataset.motionMode = "static";
      }

      const sectionTop = hash === "hero"
        ? trigger?.start ?? section?.offsetTop ?? 0
        : target.getBoundingClientRect().top + window.scrollY;
      const targetTop = Math.min(sectionTop, document.documentElement.scrollHeight - window.innerHeight);
      const distance = Math.abs(targetTop - window.scrollY);

      if (window.matchMedia(REDUCED_MOTION_QUERY).matches || savesData() || distance < 2) {
        window.scrollTo({ top: targetTop, behavior: "auto" });
        window.requestAnimationFrame(() => focusDestination(hash));
        return;
      }

      navigationTweenRef.current = gsap.to(window, {
        scrollTo: { y: targetTop, autoKill: true },
        duration: Math.min(1.45, Math.max(0.72, 0.72 + distance / 7500)),
        ease: "power2.inOut",
        overwrite: "auto",
        onComplete: () => {
          if (requestId !== navigationRequestRef.current) return;
          navigationTweenRef.current = null;
          // An example that was still loading when the page passed it is taller than its placeholder: the
          // section has moved on by then, and the page goes the rest of the way.
          if (legs > 1) travel(legs - 1);
          else focusDestination(hash);
        },
        onInterrupt: () => {
          if (requestId === navigationRequestRef.current) {
            navigationTweenRef.current = null;
          }
        },
      });
    };

    if (document.getElementById(hash)) travel();
    else waitForSection(hash, () => travel());
  }, [focusDestination, sectionRef, setOut, waitForSection]);

  return { navigateTo, skipIntro };
}
