import { useCallback, useId, useMemo, useState, type CSSProperties } from "react";
import { dashboardLabels } from "../copy/forecast.copy";
import type { LocalizedSceneCopy, SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { Choice, SceneInspector } from "../SceneInspector";
import { sceneControllerFor } from "../sceneControllers";
import type { SceneId } from "../scenes.registry";
import { useScene } from "../useScene";
import { dashboardModel, dashboardWords, selectionAt, type Walkthrough } from "./dashboard.model";
import { CHART, MAP, dashboardView, xOfYear } from "./dashboard.view";
import { metrics, products, sites, years, type Metric, type Product, type Selection, type SiteId } from "./forecast.data";
import scene from "../Scene.module.css";
import inspector from "../SceneInspector.module.css";
import panel from "../Panel.module.css";
import styles from "./Dashboard.module.css";

export type Control = "site" | "product" | "metric" | "year";

interface DashboardProps extends SceneProps {
  id: SceneId;
  copy: LocalizedSceneCopy;
  walk: Walkthrough;
  /** What a visitor can choose by hand in the full example. */
  controls: readonly Control[];
}

const inChart = (x: number, y: number) => ({ "--x": (x / CHART.width) * 100, "--y": (y / CHART.height) * 100 }) as CSSProperties;
const onMap = (x: number, y: number) => ({ "--x": (x / MAP.width) * 100, "--y": (y / MAP.height) * 100 }) as CSSProperties;
/** An invented stretch of land: its coast, a river and two lines of a railway. It goes on beyond the map, for a place that is wider. */
const COAST = "M-260 52C-190 30 -90 60 -10 36C40 22 66 40 110 26S196 -6 310 18C390 34 460 10 560 26V300H-260Z";
const RIVER = "M128 24C140 66 108 96 126 132S196 176 188 214S150 250 156 300";
const RAIL = "M-260 150L-10 128L74 98L176 142L310 118L560 96M176 142L222 224L232 300";
/** A small plant: a hall with a saw-tooth roof and a chimney. */
const PLANT = "M-7 5V-1L-2 -4V-1L3 -4V-9H6V5Z";

/** The drawn dashboard of the FORECAST-sites examples. The map, the chart and the texts are painted from one selection. */
export function Dashboard({ id, copy: localized, walk, controls, ...props }: DashboardProps) {
  const { locale } = props;
  const copy = localized[locale];
  const labels = dashboardLabels[locale];
  const [byHand, setByHand] = useState<Selection | null>(null);
  const model = useMemo(() => dashboardModel(walk, locale, byHand), [walk, locale, byHand]);
  // The slider stands at the year the drawing shows, also on the way from one step to the next.
  const [shownYear, setShownYear] = useState<Selection["year"]>(selectionAt(walk, 0).year);
  const followYear = useCallback((progress: number) => setShownYear(selectionAt(walk, progress).year), [walk]);
  const handle = useScene({ id, model, initialProgress: props.variant === "preview" ? 1 : 0, onPaint: followYear });
  const { bind, bindHtml, rootRef } = handle;
  const full = props.variant === "full";
  // Of the plants on the map only these examples show one that reported a zero.
  const hasZeros = controls.includes("product") || controls.includes("metric");

  // A choice starts from what the drawing shows at this moment, and changes one thing of it. A total stays a total
  // until a plant is chosen, or a quantity that may have none.
  const choose = (change: Partial<Selection>) => {
    if (!full) return;
    setByHand((current) => ({ ...(current ?? selectionAt(walk, sceneControllerFor(rootRef.current)?.getProgress() ?? 0)), ...(change.site || change.metric ? { scope: "site" } : {}), ...change }));
  };
  const held = byHand && { text: dashboardWords(byHand, dashboardView(byHand), locale).sentence, release: () => setByHand(null) };

  return (
    <SceneFigure
      {...props}
      id={id}
      scene={handle}
      copy={copy}
      held={held}
      aside={(
        <>
          <span className={scene.key}><i className={`${scene.swatch} ${styles.swatchA}`} {...bindHtml("key-a")} />{labels.keyA}</span>
          {walk.some((turn) => turn.change.compare) ? <span className={scene.key}><i className={`${scene.swatch} ${styles.swatchB}`} />{labels.keyB}</span> : null}
          <span className={scene.key}><i className={styles.swatchMissing}>×</i>{labels.keyMissing}</span>
          {hasZeros ? <span className={scene.key}><i className={styles.swatchZero} />{labels.keyZero}</span> : null}
          <span className={scene.key}><i className={styles.swatchSize} />{labels.keySize}</span>
        </>
      )}
      inspector={(
        <SceneInspector locale={locale} held={held}>
          {controls.includes("metric") ? <Choice<Metric> label={labels.metric} options={metrics.map((value) => ({ value, label: labels[value] }))} chosen={byHand?.metric ?? null} onChoose={(metric) => choose({ metric })} /> : null}
          {controls.includes("product") ? <Choice<Product> label={labels.product} options={products.map((value) => ({ value, label: labels[value] }))} chosen={byHand?.product ?? null} onChoose={(product) => choose({ product })} /> : null}
          {controls.includes("site") ? <Choice<SiteId> label={labels.plant} options={sites.map(({ id: value, name }) => ({ value, label: name }))} chosen={byHand?.scope === "site" ? byHand.site : null} onChoose={(site) => choose({ site })} /> : null}
          {controls.includes("year") ? <YearSlider label={labels.year} year={byHand?.year ?? shownYear} onChange={(year) => choose({ year })} /> : null}
        </SceneInspector>
      )}
    >
      <div className={`${panel.panel} ${styles.dashboard}`}>
        <dl className={styles.toolbar}>
          <div><dt>{labels.product}</dt><dd {...bindHtml("say-product")} /></div>
          <div><dt>{labels.metric}</dt><dd {...bindHtml("say-metric")} /></div>
          <div><dt>{labels.year}</dt><dd {...bindHtml("say-year")} /></div>
          <div><dt>{labels.dataSet}</dt><dd {...bindHtml("say-set")} /></div>
        </dl>

        <div className={`${styles.map} ${panel.mapCell}`}>
          <div className={panel.canvas} style={{ aspectRatio: `${MAP.width} / ${MAP.height}` }}>
            <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} focusable="false">
              <path className={styles.land} d={COAST} />
              <path className={styles.river} d={RIVER} />
              <path className={scene.context} d={RAIL} />
              {sites.map(({ id: site, at: [x, y] }) => (
                <g key={site} transform={`translate(${x} ${y})`} onClick={() => choose({ site })}>
                  <g className={styles.site} {...bind(`site-${site}`)}>
                    <circle className={styles.circle} {...bind(`circle-${site}`)} />
                    <path className={styles.plant} d={PLANT} />
                  </g>
                </g>
              ))}
            </svg>
            {sites.map(({ id: site, name, at: [x, y] }) => (
              <span key={site} className={`${panel.place} ${styles.siteName}`} style={onMap(x, y + 27)}>
                <span {...bindHtml(`site-${site}`)}>{name}</span>
              </span>
            ))}
          </div>
        </div>

        <div className={`${styles.chart} ${panel.mapCell}`}>
          <div className={panel.canvas} style={{ aspectRatio: `${CHART.width} / ${CHART.height}` }}>
            <ChartLines bind={bind} />
            {[0, 1, 2, 3, 4].map((tick) => (
              <span key={tick} className={`${panel.place} ${styles.tick}`} style={inChart(CHART.left - 8, CHART.bottom - (tick / 4) * (CHART.bottom - CHART.top))}><span {...bindHtml(`tick-${tick}`)} /></span>
            ))}
            {years.map((year, index) => <span key={year} className={panel.place} style={inChart(xOfYear(index), CHART.bottom + 16)}>{year}</span>)}
          </div>
        </div>

        <div className={styles.detail}>
          <p className={styles.plantName} {...bindHtml("say-plant")} />
          <p className={styles.value} {...bindHtml("say-value")} />
          <p className={styles.support} {...bindHtml("say-support")} />
        </div>
      </div>
    </SceneFigure>
  );
}

function ChartLines({ bind }: { bind: (key: string) => Record<string, unknown> }) {
  const clipId = useId();
  const levels = [0, 1, 2, 3, 4].map((tick) => `M${CHART.left} ${CHART.bottom - (tick / 4) * (CHART.bottom - CHART.top)}H${CHART.right}`);
  return (
    <svg viewBox={`0 0 ${CHART.width} ${CHART.height}`} focusable="false">
      <defs><clipPath id={clipId}><rect x={CHART.left} y="0" height={CHART.height} {...bind("reveal-b")} /></clipPath></defs>
      <path className={scene.context} d={levels.slice(1).join("")} />
      <path className={scene.contextStrong} d={levels[0]} />
      <g {...bind("cursor")}><path className={styles.cursor} d={`M0 ${CHART.top - 8}V${CHART.bottom}`} /></g>
      <path className={styles.gap} {...bind("gaps")} />
      <path className={styles.lineA} {...bind("line-a")} />
      <path className={styles.dotsA} {...bind("dots-a")} />
      <g clipPath={`url(#${clipId})`}>
        <g {...bind("second-set")}>
          <path className={styles.lineB} {...bind("line-b")} />
          <path className={styles.dotsB} {...bind("dots-b")} />
        </g>
      </g>
      <circle className={styles.markerA} r="5.5" {...bind("marker-a")} />
      <g {...bind("second-mark")}>
        <path className={styles.bracket} {...bind("bracket")} />
        <circle className={styles.markerB} r="5.5" {...bind("marker-b")} />
      </g>
    </svg>
  );
}

/** The years are steps, not a continuum: the slider has one place for each, and says which it is at. */
function YearSlider({ label, year, onChange }: { label: string; year: Selection["year"]; onChange: (year: Selection["year"]) => void }) {
  return (
    <label className={inspector.range}>
      <span>{label}</span>
      <input type="range" min="0" max={years.length - 1} step="1" value={years.indexOf(year)} aria-valuetext={String(year)} onChange={(event) => onChange(years[Number(event.currentTarget.value)])} />
      <output aria-hidden="true">{year}</output>
    </label>
  );
}
