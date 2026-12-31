import { Icon } from "../../components/icons/Icon";
import { reflowCopy, reflowNames } from "../copy/poliyoga-reflow.copy";
import { readings } from "../copy/readings.copy";
import { Reading, Readings } from "../Reading";
import type { SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { useScene } from "../useScene";
import { reflowModel } from "./reflow.model";
import styles from "../Scene.module.css";

/** Scene 06. An invented page whose three class cards reflow from a row to a phone stack. */
export default function ReflowScene(props: SceneProps) {
  const copy = reflowCopy[props.locale];
  const { labels } = copy;
  const scene = useScene({ id: "poliyoga-reflow", model: reflowModel, initialProgress: props.variant === "preview" ? 1 : 0 });
  const { bindHtml } = scene;

  return (
    <SceneFigure
      {...props}
      id="poliyoga-reflow"
      scene={scene}
      copy={copy}
      aside={(
        <>
          <span className={styles.key} {...bindHtml("key-cards")}><i className={`${styles.swatch} ${styles.swatchMarked}`} />{labels.keyCards}</span>
          <Readings>
            <Reading bindHtml={bindHtml} text={readings[props.locale].columns} values={{ cards: reflowNames.classes.length }} />
            <span className={`${styles.readout} ${styles.support}`}>
            <span {...bindHtml("width-wide")}>{labels.widthWide}</span>
            <span {...bindHtml("width-medium")}>{labels.widthMedium}</span>
            <span {...bindHtml("width-narrow")}>{labels.widthNarrow}</span>
            </span>
          </Readings>
        </>
      )}
    >
      <div className={styles.mock} data-scene-html>
        <div className={styles.mockFrame} {...bindHtml("frame")} />
        <div className={styles.mockBar} {...bindHtml("bar")} />
        <div className={styles.mockDots} {...bindHtml("dots")}><i /><i /><i /></div>
        <div className={styles.mockNotch} {...bindHtml("notch")} />
        <span className={styles.mockBrand} {...bindHtml("brand")}>{reflowNames.brand}</span>
        <span className={styles.mockLinks} {...bindHtml("links")}><span>{labels.navClasses}</span><span>{labels.navAbout}</span></span>
        <span className={styles.mockMenu} {...bindHtml("menu")}><Icon name="menu" /></span>
        <p className={styles.mockTitle} {...bindHtml("title")}>{labels.titleFirst}<br />{labels.titleSecond}</p>
        {reflowNames.classes.map((name, index) => (
          <div key={name} className={styles.mockCard} {...bindHtml(`card-${index}`)}>
            <i className={styles.mockCardMark} />
            <span>{name}</span>
            <div className={styles.mockCardRing} {...bindHtml("identified")} />
          </div>
        ))}
      </div>
    </SceneFigure>
  );
}
