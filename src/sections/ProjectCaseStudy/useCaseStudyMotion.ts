import { useEffect } from "react";
import { deferUntilNearViewport } from "../../motion/deferUntilNearViewport";
import { loadGsap } from "../../motion/loadGsap";

interface UseCaseStudyMotionOptions {
  articleRef: React.RefObject<HTMLElement | null>;
}

/** Draws how far the page has been read. The text itself does not move: only the examples answer the scroll. */
export function useCaseStudyMotion({ articleRef }: UseCaseStudyMotionOptions) {
  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;

    let active = true;
    let disposeAnimation = () => {};
    const activate = async () => {
      const { gsap, ScrollTrigger } = await loadGsap();
      if (!active) return;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const progressTrigger = ScrollTrigger.create({
          trigger: article,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            article.style.setProperty("--case-progress", self.progress.toFixed(4));
          },
        });

        return () => progressTrigger.kill();
      });

      disposeAnimation = () => media.revert();
    };

    const cancelActivation = deferUntilNearViewport(article, () => {
      void activate();
    }, { idleTimeout: 1200, rootMargin: "0px" });

    return () => {
      active = false;
      cancelActivation();
      disposeAnimation();
    };
  }, [articleRef]);
}
