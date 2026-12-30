import { useCallback, useRef, useState } from "react";
import type { Locale } from "../Hero/hero.types";
import { ValleyMap, type ValleyMapHandle } from "./ValleyMap";
import { useValleyStory } from "./useValleyStory";
import { stepAt, stepShare, type StepIndex } from "./valley.camera";
import { whatIBuildCopy } from "./whatIBuild.copy";
import styles from "./WhatIBuild.module.css";

interface WhatIBuildProps {
  locale: Locale;
}

const STEP_KEYS = ["data", "analysis", "map"] as const;
const MAP_STEP = 2;

/** What I do, told on one project: a cell of ground is followed from the relief to its class to a map. */
export function WhatIBuild({ locale }: WhatIBuildProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mapRef = useRef<ValleyMapHandle>(null);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [step, setStep] = useState<StepIndex>(0);
  const copy = whatIBuildCopy[locale];

  const show = useCallback((progress: number) => {
    mapRef.current?.show(progress);
    setStep(stepAt(progress));
    stepRefs.current.forEach((item, index) => item?.style.setProperty("--share", String(Math.round(stepShare(progress, index as StepIndex) * 1000) / 1000)));
  }, []);
  const { mode, goTo } = useValleyStory({ sectionRef, show, layoutKey: locale });

  const openMap = useCallback(() => goTo(MAP_STEP), [goTo]);
  const leaveMap = useCallback(() => stepRefs.current[MAP_STEP]?.querySelector("button")?.focus({ preventScroll: true }), []);

  return (
    <section id="work" ref={sectionRef} className={styles.section} data-story={mode} aria-labelledby="what-i-build-title">
      <div className={styles.frameTrack}>
        <div className={styles.frame} data-story-held="frame">
          <header className={styles.intro}>
            <h2 id="what-i-build-title" tabIndex={-1}>{copy.heading}</h2>
            <p className={styles.question}>{copy.question}</p>
            <p className={styles.supporting}>{copy.supporting}</p>
          </header>

          <div className={styles.storyTrack}>
            <div className={styles.story} data-story-held="story">
              <ol className={styles.steps}>
                {copy.stages.map((stage, index) => (
                  <li
                    key={STEP_KEYS[index]}
                    ref={(item) => {
                      stepRefs.current[index] = item;
                    }}
                    className={styles.step}
                    data-current={index === step ? "" : undefined}
                  >
                    <h3>
                      <button type="button" aria-current={index === step ? "step" : undefined} onClick={() => goTo(index as StepIndex)}>{stage.name}</button>
                    </h3>
                    <p>{stage.invitation ? `${stage.detail} ${stage.invitation}` : stage.detail}</p>
                  </li>
                ))}
              </ol>

              <ValleyMap ref={mapRef} copy={copy.map} onOpenMap={openMap} onLeaveMap={leaveMap} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
