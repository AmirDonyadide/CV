import { LINE_LENGTH, journeyLabel, journeyNodes, journeySize } from "./journey.geometry";
import { Parts, partsOf } from "../../components/parts/Parts";
import { TimelineRail } from "../../geometry/TimelineRail";
import { useRef, type CSSProperties } from "react";
import type { Locale } from "../Hero/hero.types";
import { JourneyRoute } from "./JourneyRoute";
import { journeyCopy } from "./journey.copy";
import { useJourneyTimeline } from "./useJourneyTimeline";
import styles from "./Journey.module.css";

interface JourneyProps {
  locale: Locale;
}

interface JourneyDateProps {
  value: string;
}

function JourneyDate({ value }: JourneyDateProps) {
  const [start, end] = value.split(/\s+–\s+/, 2);

  if (!end) return <time>{value}</time>;

  return (
    <time className={styles.dateRange}>
      <span className={styles.datePart}>{start} –</span>{" "}
      <span className={styles.datePart}>{end}</span>
    </time>
  );
}

function locationStyle(id: keyof typeof journeyNodes): CSSProperties {
  const { x, y } = journeyLabel(journeyNodes[id]);
  return {
    '--location-x': `${x / journeySize.width * 100}%`,
    '--location-y': `${y / journeySize.height * 100}%`,
  } as CSSProperties;
}

export function Journey({ locale }: JourneyProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const copy = journeyCopy[locale];
  const [tehran, milan] = copy.degrees;
  const [karlsruhe, bonn] = copy.exchanges;

  useJourneyTimeline({ sectionRef });

  return (
    <section id="journey" ref={sectionRef} className={styles.section} aria-labelledby="journey-title">
      <header className={styles.sectionHeader}>
        <h2 id="journey-title" tabIndex={-1}>{copy.heading}</h2>
      </header>

      <div className={styles.routeStage} data-journey-stage>
        <TimelineRail selector="[data-journey-entry]" accentSelector="[data-location=tehran], [data-location=milan]" terminalSelector="[data-location=bonn]" lineLength={LINE_LENGTH} className={styles.mobileRail} />
        <JourneyRoute label={copy.routeLabel} />

        {[tehran, milan].map((degree) => (
          <article
            key={degree.id}
            style={locationStyle(degree.id)}
            className={`${styles.entry} ${styles.degreeEntry}`}
            data-journey-entry={degree.id}
            data-lit
            data-location={degree.id}
            aria-labelledby={`${degree.id}-journey-title`}
          >
            <p className={styles.city}>{degree.city}</p>
            <JourneyDate value={degree.date} />
            <h3 id={`${degree.id}-journey-title`}>{degree.title}</h3>
            <p className={styles.institution}>{degree.institution}</p>
            <p className={styles.degreeFacts}>
              <span>{degree.grade}</span>
            </p>
            <p className={styles.thesis}>
              <span>{copy.thesisLabel}</span>
              <strong>{degree.thesis}</strong>
            </p>
          </article>
        ))}

        {[karlsruhe, bonn].map((exchange) => (
          <article
            key={exchange.id}
            style={locationStyle(exchange.id)}
            className={`${styles.entry} ${styles.exchangeEntry}`}
            data-journey-entry={exchange.id}
            data-lit
            data-location={exchange.id}
            aria-labelledby={`${exchange.id}-journey-title`}
          >
            <p className={styles.city}>{exchange.city}</p>
            <JourneyDate value={exchange.date} />
            <h3 id={`${exchange.id}-journey-title`}>{exchange.institution}</h3>
            <div className={styles.description}><Parts items={partsOf(exchange.description)} /></div>
          </article>
        ))}
      </div>
    </section>
  );
}
