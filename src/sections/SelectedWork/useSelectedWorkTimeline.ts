import { useEffect, useRef } from "react";
import type { ScrollTrigger as ScrollTriggerInstance } from "gsap/ScrollTrigger";
import { deferUntilNearViewport } from "../../motion/deferUntilNearViewport";
import type { SelectedWorkLayout } from "../../motion/layoutMode";
import { loadGsap } from "../../motion/loadGsap";
import { scrollPageTo } from "../../motion/scrollPageTo";
import { requestScrollRefresh } from "../../motion/scrollRefresh";
import {
  approachedProgress, approachedScrollOffset, playedProgress, stretchProgress, windowedProgress, windowedStretch,
} from "../../motion/scrollTrack";
import { activeStoryIndex, storyProgress } from "../../motion/storyProgress";
import { SCENE_BOUND_EVENT, SCENE_READY_EVENT, registerReachableScene, registerSceneScrollDriver } from "../../scenes/sceneControllers";
import { homePreviews } from "../../scenes/scenes.registry";
import type { ProjectSlug } from "./selectedWork.types";

interface UseSelectedWorkTimelineOptions {
  sectionRef: React.RefObject<HTMLElement | null>;
  /** The layout React has mounted. The hook binds to its nodes and rebinds when it changes. */
  layout: SelectedWorkLayout;
  reducedMotion: boolean;
  /**
   * Called when the stage shows another project: `active` is the project now
   * shown, `leaving` the one fading out behind it, or null once it is gone.
   */
  onStageChange: (active: number, leaving: number | null) => void;
  /**
   * Called on every scroll update of the stage with the active project and
   * how far its scene has played (0 to 1). The scene plays over the stretch
   * from the moment the stage takes the project up until its held text is let
   * go, or through most of the story where the text is not held. It runs
   * whether or not the active project changed.
   */
  onStoryProgress?: (active: number, progress: number) => void;
}

/** Share of the viewport height at which the reading line sits. */
const READING_LINE = 0.52;

/**
 * Where a preview plays inside its stretch of scroll, as shares of that
 * stretch. The stretch begins when the stage takes the project up (its story
 * reaches the reading line, with its text still coming up to the place it is
 * held at) and ends where the held text is let go. The preview keeps its first
 * step while it fades in, plays through the rest, and rests on its result.
 */
const PLAY_FROM = 0.08;
const PLAY_TO = 0.78;

export function useSelectedWorkTimeline({
  sectionRef, layout, reducedMotion, onStageChange, onStoryProgress,
}: UseSelectedWorkTimelineOptions) {
  // The timeline calls the latest handlers. A handler that is a new function on
  // every render must not tear the timeline down and bind it again.
  const handlers = useRef({ onStageChange, onStoryProgress });
  useEffect(() => {
    handlers.current = { onStageChange, onStoryProgress };
  });
  const bound = useRef(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let active = true;
    let disposeAnimation = () => {};
    const activate = async () => {
      const { gsap, ScrollTrigger } = await loadGsap();
      if (!active) return;

      // Every run starts from the nodes that are mounted now: the stage and the
      // stacked figures never exist together, and a change of layout or of the
      // motion preference runs this effect again.
      const context = gsap.context(() => {
        const select = gsap.utils.selector(section);
        const scenes = select<HTMLElement>("[data-project-scene]");
        const stories = select<HTMLElement>("[data-project-story]");
        const indexItems = select<HTMLElement>("[data-project-index]");

        if (reducedMotion) {
          section.dataset.motionMode = "static";
          section.dataset.activeProject = "all";
          return;
        }

        if (layout === "stacked") {
          section.dataset.motionMode = window.matchMedia("(max-width: 43.74875em)").matches ? "mobile" : "tablet";
          section.dataset.activeProject = "all";
          const triggers: ScrollTriggerInstance[] = [];

          stories.forEach((story) => {
            // The story's illustration is inside it and comes in with it.
            const timeline = gsap.timeline({ defaults: { ease: "none" } })
              .fromTo(story, { "--lit": 0, y: 24 }, { "--lit": 1, y: 0, duration: 1 }, 0);

            triggers.push(ScrollTrigger.create({
              trigger: story,
              start: "top 88%",
              end: "top 62%",
              animation: timeline,
              scrub: 0.3,
              invalidateOnRefresh: true,
            }));
          });

          return () => triggers.forEach((trigger) => trigger.kill());
        }

        section.dataset.motionMode = "desktop";
        let activeIndex = 0;
        let storyStarts: number[] = [];
        let sequenceEnd = 0;
        let previewTimeline: ReturnType<typeof gsap.timeline> | null = null;
        // Where each story's text is held, and how far the page scrolls while it is: null where the text is not held.
        let holds: ({ holdAt: number; held: number; height: number } | null)[] = [];

        const updateStoryStarts = () => {
          storyStarts = stories.map((story) => story.getBoundingClientRect().top + window.scrollY);
          const last = stories[stories.length - 1];
          sequenceEnd = last ? last.getBoundingClientRect().bottom + window.scrollY : 0;
          holds = stories.map((story) => {
            const body = story.querySelector<HTMLElement>("[data-story-body]");
            const travel = story.querySelector<HTMLElement>("[data-story-travel]");
            if (!body || !travel || body.dataset.held !== "true") return null;
            return {
              holdAt: Number.parseFloat(getComputedStyle(body).top) || 0,
              held: body.offsetHeight,
              height: travel.getBoundingClientRect().bottom - story.getBoundingClientRect().top,
            };
          });
        };

        const readingLine = () => window.scrollY + window.innerHeight * READING_LINE;
        // The distance a story's text still has to come up, from the reading line to the place it is held at.
        // The first story comes up together with the stage: its preview waits until both are in place.
        const approachOf = (index: number, hold: { holdAt: number }) => (index === 0 ? 0 : Math.max(0, window.innerHeight * READING_LINE - hold.holdAt));
        const resolveActiveIndex = () => activeStoryIndex(readingLine(), storyStarts);

        const setAccessibleScene = (nextIndex: number) => {
          scenes.forEach((scene, index) => {
            scene.setAttribute("aria-hidden", index === nextIndex ? "false" : "true");
          });
          // The current entry of the index carries the line that follows its scene.
          indexItems.forEach((item, index) => {
            item.toggleAttribute("data-current", index === nextIndex);
            // Says in words which project the illustration on the stage belongs to.
            if (index === nextIndex) item.setAttribute("aria-current", "true");
            else item.removeAttribute("aria-current");
          });
        };

        // Project selection. An unchanged project returns early here; the
        // within-story progress below is reported separately and never does.
        const setProjectState = (nextIndex: number, immediate = false) => {
          const targetIndex = Math.max(0, Math.min(scenes.length - 1, nextIndex));
          if (!immediate && targetIndex === activeIndex) return;

          previewTimeline?.kill();
          gsap.killTweensOf([scenes, indexItems].flat());

          const opacity = (scene: HTMLElement) => Number.parseFloat(gsap.getProperty(scene, "opacity") as string) || 0;
          const outgoingIndex = scenes.reduce(
            (dominant, scene, index) => opacity(scene) > opacity(scenes[dominant]) ? index : dominant,
            activeIndex,
          );
          const outgoing = scenes[outgoingIndex];
          const incoming = scenes[targetIndex];

          activeIndex = targetIndex;
          section.dataset.activeProject = incoming.dataset.projectScene ?? String(targetIndex);
          setAccessibleScene(targetIndex);

          // Turned back before the other drawing has come: this one returns from where it has faded to.
          if (!immediate && outgoing === incoming) {
            handlers.current.onStageChange(targetIndex, null);
            gsap.set(scenes.filter((scene) => scene !== incoming), { autoAlpha: 0, zIndex: 0 });
            gsap.set(incoming, { zIndex: 2 });
            previewTimeline = gsap.timeline({ defaults: { overwrite: "auto", duration: 0.14, ease: "power1.out" } })
              .to(incoming, { autoAlpha: 1 }, 0)
              .to(indexItems, { "--lit": (index: number) => (index === targetIndex ? 1 : 0) }, 0);
            return;
          }

          if (immediate) {
            handlers.current.onStageChange(targetIndex, null);
            gsap.set(scenes, {
              autoAlpha: (index) => index === targetIndex ? 1 : 0,
              y: 0,
              zIndex: (index) => index === targetIndex ? 2 : 0,
            });
            gsap.set(indexItems, { "--lit": (index: number) => (index === targetIndex ? 1 : 0) });
            return;
          }

          // The incoming illustration is mounted before it fades in, and the
          // outgoing one stays mounted until the crossfade has ended.
          handlers.current.onStageChange(targetIndex, outgoingIndex);

          scenes.forEach((scene, index) => {
            if (index !== outgoingIndex && index !== targetIndex) {
              gsap.set(scene, { autoAlpha: 0, y: 0, zIndex: 0 });
            }
          });

          gsap.set(outgoing, { zIndex: 1 });
          gsap.set(incoming, { zIndex: 2 });

          // Both drawings hold text in the same place, so one has nearly gone before the other comes: crossfaded,
          // neither could be read. They stay where they are, as the stage does.
          previewTimeline = gsap.timeline({ defaults: { overwrite: "auto" } })
            .to(outgoing, { autoAlpha: 0, duration: 0.14, ease: "power1.in" }, 0)
            .to(incoming, { autoAlpha: 1, duration: 0.26, ease: "power1.out" }, 0.08)
            .to(indexItems, {
              "--lit": (index: number) => (index === targetIndex ? 1 : 0),
              duration: 0.26,
              ease: "power1.out",
            }, 0)
            .set(outgoing, { zIndex: 0 }, 0.14)
            .call(() => handlers.current.onStageChange(targetIndex, null), undefined, 0.34);
        };

        const reportStoryProgress = () => {
          const report = handlers.current.onStoryProgress;
          if (!report) return;
          const line = readingLine();
          const index = activeStoryIndex(line, storyStarts);
          const hold = holds[index];
          // A held story plays its scene from the moment the stage shows it, while its text comes up and
          // then stays in place. One that is not held plays it through the middle of the story, with the
          // result on screen for the rest.
          const progress = hold
            ? windowedProgress(approachedProgress({ ...hold, top: storyStarts[index] - window.scrollY }, approachOf(index, hold)), PLAY_FROM, PLAY_TO)
            : playedProgress(Math.min(1, Math.max(0, (storyProgress(line, storyStarts[index], storyStarts[index + 1] ?? sequenceEnd) - 0.1) / 0.62)));
          report(index, progress);
        };

        // The page offset at which a story's scene shows `progress`: the inverse of the report above.
        const storyOffset = (index: number, progress: number) => {
          const hold = holds[index];
          const start = storyStarts[index];
          if (hold) return approachedScrollOffset(start, hold, approachOf(index, hold), windowedStretch(progress, PLAY_FROM, PLAY_TO));
          const end = storyStarts[index + 1] ?? sequenceEnd;
          return start + (0.1 + 0.62 * stretchProgress(progress)) * (end - start) - window.innerHeight * READING_LINE;
        };
        // An illustration on the stage is driven by scroll, and says so: the page can then be taken
        // back to the place where it shows a given progress (after a change of language).
        const drivers = new Map<Element, () => void>();
        const bindStaged = () => {
          // An illustration that has left the stage is let go.
          drivers.forEach((unregister, figure) => {
            if (figure.isConnected) return;
            unregister();
            drivers.delete(figure);
          });
          scenes.forEach((slot, index) => {
            const figure = slot.querySelector("figure[data-scene-id]");
            if (!figure || drivers.has(figure)) return;
            drivers.set(figure, registerSceneScrollDriver(figure, {
              scrollToProgress: (progress, behavior = "smooth") => scrollPageTo(storyOffset(index, progress), behavior),
            }));
          });
        };
        bindStaged();
        section.addEventListener(SCENE_READY_EVENT, bindStaged);
        // The stage mounts one illustration at a time; the page can be taken to any of the three.
        const forgetReachable = scenes.map((slot, index) => registerReachableScene(homePreviews[slot.dataset.projectScene as ProjectSlug], "preview", {
          scrollToProgress: (progress, behavior = "smooth") => scrollPageTo(storyOffset(index, progress), behavior),
        }));

        const update = (immediate = false, index = resolveActiveIndex()) => {
          setProjectState(index, immediate);
          reportStoryProgress();
        };

        gsap.set(scenes, { autoAlpha: 0, y: 0, zIndex: 0 });
        gsap.set(indexItems, { "--lit": 0 });
        updateStoryStarts();
        update(true);

        const trigger = ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          invalidateOnRefresh: true,
          onUpdate: () => update(),
          onEnter: () => update(),
          onEnterBack: () => update(),
          onLeave: () => update(true, scenes.length - 1),
          onLeaveBack: () => update(true, 0),
          onRefresh: () => {
            updateStoryStarts();
            update(true);
          },
        });

        section.dispatchEvent(new CustomEvent(SCENE_BOUND_EVENT, { bubbles: true }));

        return () => {
          section.removeEventListener(SCENE_READY_EVENT, bindStaged);
          drivers.forEach((unregister) => unregister());
          forgetReachable.forEach((forget) => forget());
          previewTimeline?.kill();
          trigger.kill();
        };
      }, section);

      // The section is bound when the page comes near it, often in mid-scroll: the measurement waits for the scroll to end.
      document.fonts.ready.then(() => {
        if (active) requestScrollRefresh();
      });

      disposeAnimation = () => {
        // Reverting the context kills its tweens and triggers and clears the
        // inline styles they set, so the next layout starts clean.
        context.revert();
        delete section.dataset.motionMode;
        delete section.dataset.activeProject;
      };
    };

    // The first binding waits until the section is near; a change of layout or of the
    // motion preference binds the newly mounted nodes at once, so they are never left loose.
    const cancelActivation = bound.current
      ? (void activate(), () => {})
      : deferUntilNearViewport(section, () => {
        bound.current = true;
        void activate();
      }, { idleTimeout: 900, rootMargin: "800px 0px" });

    return () => {
      active = false;
      cancelActivation();
      disposeAnimation();
    };
  }, [sectionRef, layout, reducedMotion]);
}
