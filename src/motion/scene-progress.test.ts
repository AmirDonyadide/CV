import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { classifierModel } from "../scenes/additional/classifier.model.ts";
import { maskModel } from "../scenes/additional/mask.model.ts";
import { ndviModel } from "../scenes/additional/ndvi.model.ts";
import { reflowModel } from "../scenes/additional/reflow.model.ts";
import { exposureModel } from "../scenes/landslide/exposure.model.ts";
import { LAYERS_PREVIEW_PROGRESS, layersModel } from "../scenes/landslide/layers.model.ts";
import { profileModel } from "../scenes/landslide/profile.model.ts";
import { aggregateModel } from "../scenes/nl2map/aggregate.model.ts";
import { REMOVE_PREVIEW_PROGRESS, removeModel } from "../scenes/nl2map/remove.model.ts";
import { simplifyModel } from "../scenes/nl2map/simplify.model.ts";
import { NODE_ATTRIBUTE, nodeProps, paintFrame } from "../scenes/paint.ts";
import {
  DRAW_DASH, DRAW_DASH_ARRAY, SCENE_STOPS, clampProgress, drawOffset, leg, nearestStop, span, type SceneFrame, type SceneModel,
} from "../scenes/progress.ts";
import { registerSceneController, sceneControllerFor, type SceneController } from "../scenes/sceneControllers.ts";
import { homePreviews, sceneIds, sceneModules, type SceneId } from "../scenes/scenes.registry.ts";
import { compareModel } from "../scenes/se4g/compare.model.ts";
import { INDICATOR_PREVIEW_PROGRESS, indicatorModel } from "../scenes/se4g/indicator.model.ts";
import { locateModel } from "../scenes/se4g/locate.model.ts";
import { additionalWorkPanel, nextOpenExample, railScrollsExamples, selectedWorkLayout, shownExample } from "./layoutMode.ts";
import { movedReadingAnchor, pickReadingAnchor, readingAnchorOffset, type BlockEdges } from "./readingAnchor.ts";
import { activeStoryIndex, storyProgress } from "./storyProgress.ts";

/** One progress function per scene. The record is exhaustive: a scene without a model does not compile. */
const models: Record<SceneId, SceneModel> = {
  "nl2map-remove": removeModel,
  "nl2map-simplify": simplifyModel,
  "nl2map-aggregate": aggregateModel,
  "se4g-locate": locateModel,
  "se4g-compare": compareModel,
  "se4g-indicator": indicatorModel,
  "landslide-profile": profileModel,
  "landslide-layers": layersModel,
  "landslide-exposure": exposureModel,
  "landsat-ndvi": ndviModel,
  "layeralterator-mask": maskModel,
  "poliyoga-reflow": reflowModel,
  "classifier-sort": classifierModel,
};

const forwards = Array.from({ length: 121 }, (_, index) => index / 120);
/** The nodes of a frame and the attributes each one carries. */
const shape = (frame: SceneFrame) => new Map(Object.entries(frame).map(([key, node]) => [key, new Set(Object.keys(node))]));
const block = (top: number, height = 120): BlockEdges => ({ top, bottom: top + height });

test("progress is clamped to [0, 1] and has four stops", () => {
  assert.deepEqual([...SCENE_STOPS], [0, 1 / 3, 2 / 3, 1]);
  assert.equal(clampProgress(-0.4), 0);
  assert.equal(clampProgress(1.7), 1);
  assert.equal(clampProgress(0.25), 0.25);
  assert.equal(clampProgress(Number.NaN), 0);
  assert.equal(clampProgress(Number.POSITIVE_INFINITY), 1);
  assert.equal(clampProgress(Number.NEGATIVE_INFINITY), 0);
  assert.deepEqual([0, 0.16, 0.17, 0.49, 0.51, 0.84, 1, 4].map(nearestStop), [0, 0, 1, 1, 2, 3, 3, 3]);
});

test("each move between two stops starts after one stop and ends before the next", () => {
  for (const index of [0, 1, 2] as const) {
    const from = SCENE_STOPS[index];
    const to = SCENE_STOPS[index + 1];
    assert.equal(leg(from, index), 0);
    assert.equal(leg(from + 0.02, index), 0, "the scene rests just after a stop");
    assert.equal(leg(to - 0.02, index), 1, "and has arrived just before the next");
    assert.equal(leg(to, index), 1);
    assert.ok(Math.abs(leg((from + to) / 2, index) - 0.5) < 1e-9);
    let previous = 0;
    for (let step = 0; step <= 100; step += 1) {
      const value = leg(from + ((to - from) * step) / 100, index);
      assert.ok(value >= previous && value <= 1);
      previous = value;
    }
  }
  assert.equal(span(0.5, 0.2, 0.4), 1);
  assert.equal(span(0.1, 0.2, 0.4), 0);
});

// Dashes are laid out in screen pixels and scaled by the path's length in drawing units, so on a
// drawing shown at `scale` times its own size a path of length 1 is `scale` long in dash units.
const drawnShare = (share: number, scale: number) => Math.min(1, Math.max(0, DRAW_DASH - drawOffset(share)) / scale);
const lineHidden = (share: number, scale: number) => drawOffset(share) >= scale && drawOffset(share) <= 2 * DRAW_DASH - scale;

test("a drawn-on line is hidden at the start and complete at the end at any drawing size", () => {
  assert.equal(DRAW_DASH_ARRAY, `${DRAW_DASH} ${DRAW_DASH}`);
  assert.equal(drawOffset(0), DRAW_DASH);
  assert.equal(drawOffset(1), 0);
  // From a 288 px phone stage to a 2160 px one, for a drawing 720 units wide.
  for (const scale of [0.4, 0.5, 1, 1.4, 2, 3]) {
    assert.ok(lineHidden(0, scale), `the line shows before it is drawn at scale ${scale}`);
    assert.equal(drawnShare(1, scale), 1, `the line stops short at scale ${scale}`);
    let previous = 0;
    for (let step = 0; step <= 50; step += 1) {
      const shown = drawnShare(step / 50, scale);
      assert.ok(shown >= previous, "the line only grows");
      previous = shown;
    }
  }
});

test("all thirteen scenes have a progress function", () => {
  assert.equal(sceneIds.length, 13);
  assert.deepEqual(new Set(Object.keys(models)), new Set(sceneIds));
});

for (const id of sceneIds) {
  const model = models[id];

  test(`${id}: any progress value gives one complete, finite frame`, () => {
    const reference = shape(model(0));
    assert.ok(reference.size > 0);
    for (const progress of forwards) {
      const frame = model(progress);
      // The same nodes and attributes at every value: nothing is created or dropped on the way.
      assert.deepEqual(shape(frame), reference, `the frame changes shape at ${progress}`);
      for (const [key, node] of Object.entries(frame)) {
        for (const [name, value] of Object.entries(node)) {
          if (typeof value === "number") assert.ok(Number.isFinite(value), `${key}.${name} is ${value} at ${progress}`);
          else assert.ok(!/NaN|undefined|Infinity/.test(value), `${key}.${name} is "${value}" at ${progress}`);
          if (name === "opacity") assert.ok(Number(value) >= 0 && Number(value) <= 1, `${key}.opacity is ${value} at ${progress}`);
        }
      }
    }
  });

  test(`${id}: seeking is deterministic and fully reversible`, () => {
    const visit = (values: number[]) => values.map((value) => JSON.stringify(model(clampProgress(value))));
    const up = visit(forwards);
    // 0 → 1 → 0: every frame on the way back equals the frame met on the way up.
    assert.deepEqual(visit([...forwards].reverse()), [...up].reverse());
    // Arbitrary seeks land on the same frames as a steady run.
    const jumps = [0.9, 0.05, 1, 0, 2 / 3, 1 / 3, 0.5, 0.5, 0.25];
    assert.deepEqual(visit(jumps), jumps.map((value) => up[Math.round(value * 120)] ?? JSON.stringify(model(value))));
    // Values outside the range hold the first and the last frame.
    assert.equal(JSON.stringify(model(clampProgress(-3))), up[0]);
    assert.equal(JSON.stringify(model(clampProgress(7))), up[120]);
    assert.equal(JSON.stringify(model(clampProgress(Number.NaN))), up[0]);
  });

  test(`${id}: the scene rests at every stop and its result holds`, () => {
    for (const stop of SCENE_STOPS) {
      const atStop = JSON.stringify(model(stop));
      if (stop > 0) assert.equal(JSON.stringify(model(stop - 0.015)), atStop, `not at rest just before ${stop}`);
      if (stop < 1) assert.equal(JSON.stringify(model(stop + 0.015)), atStop, `not at rest just after ${stop}`);
    }
    // Something changes between each pair of stops: four states, not three.
    SCENE_STOPS.slice(1).forEach((stop, index) =>
      assert.notEqual(JSON.stringify(model(stop)), JSON.stringify(model(SCENE_STOPS[index])), `stops ${index + 1} and ${index + 2} look the same`));
  });
}

test("each scene is drawn by the module the registry names, loaded on its own", () => {
  const renderer = readFileSync(new URL("../scenes/SceneRenderer.tsx", import.meta.url), "utf8");
  assert.equal(new Set(Object.values(sceneModules)).size, 13);
  for (const id of sceneIds) {
    const module = sceneModules[id];
    assert.ok(existsSync(new URL(`../scenes/${module}.tsx`, import.meta.url)), `${module}.tsx is missing`);
    // The renderer's loader for this id is a dynamic import of that module: one chunk per scene.
    assert.ok(renderer.includes(`"${id}": () => import("./${module}")`), `${id} is not loaded from ${module}`);
  }
  // No drawing is imported statically by the renderer, which every page loads.
  assert.doesNotMatch(renderer, /^import .* from "\.\/(?:nl2map|se4g|landslide|additional)\//m);
});

test("homepage previews show their scene's result", () => {
  assert.deepEqual(homePreviews, { nl2map: "nl2map-remove", se4g: "se4g-indicator", landslide: "landslide-layers" });
  for (const progress of [REMOVE_PREVIEW_PROGRESS, INDICATOR_PREVIEW_PROGRESS, LAYERS_PREVIEW_PROGRESS]) assert.equal(progress, 1);
});

// --- Painting ---------------------------------------------------------------------------------

// The painter only needs these members of an element. HTMLElement does not exist under Node,
// so an HTML node is modelled by a class the painter can test with `instanceof`.
class FakeElement {
  attributes = new Map<string, string>();
  textContent = "";
  writes = 0;
  style = {
    values: new Map<string, string>(),
    owner: this as FakeElement,
    set opacity(value: string) { this.values.set("opacity", value); this.owner.writes += 1; },
    set transform(value: string) { this.values.set("transform", value); this.owner.writes += 1; },
    setProperty(name: string, value: string) { this.values.set(name, value); this.owner.writes += 1; },
  };
  setAttribute(name: string, value: string) { this.attributes.set(name, value); this.writes += 1; }
  snapshot() {
    return { attributes: new Map(this.attributes), style: new Map(this.style.values), text: this.textContent };
  }
}
class FakeHtmlElement extends FakeElement {}
(globalThis as { HTMLElement?: unknown }).HTMLElement = FakeHtmlElement;

type Paintables = Parameters<typeof paintFrame>[0];
function fakeNodes(frame: SceneFrame, html: (key: string) => boolean) {
  const elements = new Map(Object.keys(frame).map((key) => [key, html(key) ? new FakeHtmlElement() : new FakeElement()]));
  const nodes = new Map([...elements].map(([key, element]) => [key, [element]])) as unknown as Paintables;
  const state = () => new Map([...elements].map(([key, element]) => [key, element.snapshot()]));
  const writes = () => [...elements.values()].reduce((sum, element) => sum + element.writes, 0);
  return { nodes, state, writes };
}

for (const id of sceneIds) {
  test(`${id}: painting 0 → 1 → 0 leaves the drawing as it started`, () => {
    const model = models[id];
    const html = (key: string) => key.startsWith("label") || key.startsWith("key") || id === "poliyoga-reflow";
    const fresh = fakeNodes(model(0), html);
    paintFrame(fresh.nodes, new Map(), model(0));

    const painted = fakeNodes(model(0), html);
    const written = new Map<string, string>();
    for (const progress of [...forwards, ...[...forwards].reverse()]) paintFrame(painted.nodes, written, model(progress));
    assert.deepEqual(painted.state(), fresh.state());

    // A direct seek to the result equals arriving there step by step.
    const direct = fakeNodes(model(0), html);
    paintFrame(direct.nodes, new Map(), model(1));
    const stepped = fakeNodes(model(0), html);
    const steppedWritten = new Map<string, string>();
    for (const progress of forwards) paintFrame(stepped.nodes, steppedWritten, model(progress));
    assert.deepEqual(stepped.state(), direct.state());

    // Painting the same frame again writes nothing.
    const before = stepped.writes();
    paintFrame(stepped.nodes, steppedWritten, model(1));
    assert.equal(stepped.writes(), before);
  });
}

test("the first render and the painter agree on every attribute", () => {
  const frame = { node: { opacity: 0.5, "--x": 12.346, "stroke-dashoffset": 0.25, transform: "translate(4 5)", d: "M0 0" } };
  assert.deepEqual(nodeProps("node", frame.node), {
    [NODE_ATTRIBUTE]: "node",
    strokeDashoffset: "0.25",
    transform: "translate(4 5)",
    d: "M0 0",
    style: { opacity: "0.5", "--x": "12.35" },
  });
  // On an HTML node a transform is a style, as the painter writes it.
  assert.deepEqual(nodeProps("node", { transform: "translate(4px, 5px)" }, true), {
    [NODE_ATTRIBUTE]: "node",
    style: { transform: "translate(4px, 5px)" },
  });
  assert.deepEqual(nodeProps("missing", undefined), { [NODE_ATTRIBUTE]: "missing" });

  const svg = new FakeElement();
  const htmlNode = new FakeHtmlElement();
  paintFrame(new Map([["node", [svg, htmlNode]]]) as unknown as Paintables, new Map(), frame);
  assert.equal(svg.attributes.get("transform"), "translate(4 5)");
  assert.equal(htmlNode.style.values.get("transform"), "translate(4 5)");
  assert.equal(svg.style.values.get("opacity"), "0.5");
  assert.equal(svg.style.values.get("--x"), "12.35");
  assert.equal(svg.attributes.get("stroke-dashoffset"), "0.25");
});

test("a scene's controller is found from any node inside it, until the scene unmounts", () => {
  const root = { closest: () => root } as unknown as Element;
  const inside = { closest: () => root } as unknown as Element;
  const outside = { closest: () => null } as unknown as Element;
  const controller: SceneController = { id: "nl2map-remove", stops: SCENE_STOPS, getProgress: () => 0, setProgress: () => {} };
  const unregister = registerSceneController(root, controller);
  assert.equal(sceneControllerFor(root), controller);
  assert.equal(sceneControllerFor(inside), controller);
  assert.equal(sceneControllerFor(outside), undefined);
  assert.equal(sceneControllerFor(null), undefined);

  // A remount registers a new controller; the old cleanup must not remove it.
  const next: SceneController = { ...controller };
  const unregisterNext = registerSceneController(root, next);
  unregister();
  assert.equal(sceneControllerFor(root), next);
  unregisterNext();
  assert.equal(sceneControllerFor(root), undefined);
});

// --- Layout -----------------------------------------------------------------------------------

test("Selected Work mounts the stage only when it is wide and motion is allowed", () => {
  assert.equal(selectedWorkLayout(true, false), "stage");
  assert.equal(selectedWorkLayout(true, true), "stacked");
  assert.equal(selectedWorkLayout(false, false), "stacked");
  assert.equal(selectedWorkLayout(false, true), "stacked");
});

test("an Additional Work example opens beside the list when wide and in place when narrow", () => {
  assert.equal(additionalWorkPanel(true), "rail");
  assert.equal(additionalWorkPanel(false), "inline");
  // Beside the list one example is always shown: the first, until another is chosen.
  assert.equal(shownExample("rail", null, "landsat"), "landsat");
  assert.equal(shownExample("rail", "poliyoga", "landsat"), "poliyoga");
  assert.equal(nextOpenExample("rail", "landsat", "poliyoga"), "poliyoga");
  assert.equal(nextOpenExample("rail", "poliyoga", "poliyoga"), "poliyoga", "the rail never empties");
  // In place nothing is open at first, a button opens its example and the same button closes it.
  assert.equal(shownExample("inline", null, "landsat"), null);
  assert.equal(nextOpenExample("inline", null, "classifier"), "classifier");
  assert.equal(nextOpenExample("inline", "classifier", "classifier"), null);
  assert.equal(nextOpenExample("inline", "classifier", "landsat"), "landsat");
});

test("scroll picks the Additional Work example only beside the list, with motion allowed and room for an example", () => {
  assert.equal(railScrollsExamples("rail", false, true), true);
  // With reduced motion the visitor picks the example, and in place a card opens its own.
  assert.equal(railScrollsExamples("rail", true, true), false);
  assert.equal(railScrollsExamples("inline", false, true), false);
  assert.equal(railScrollsExamples("inline", true, true), false);
  // In a low window the rail could not show an example whole for as long as it is held.
  assert.equal(railScrollsExamples("rail", false, false), false);
});

test("the chosen example survives a change of layout in both directions", () => {
  // Narrow, open the classifier example, then widen: the rail shows it.
  let open: string | null = nextOpenExample("inline", shownExample("inline", null, "landsat"), "classifier");
  assert.equal(shownExample("rail", open, "landsat"), "classifier");
  // Wide with nothing chosen shows the first project; narrowing closes it again.
  assert.equal(shownExample("inline", null, "landsat"), null);
  // Wide, choose PoliYoga, then narrow: it stays open in place and its button closes it.
  open = nextOpenExample("rail", shownExample("rail", null, "landsat"), "poliyoga");
  assert.equal(shownExample("inline", open, "landsat"), "poliyoga");
  assert.equal(nextOpenExample("inline", shownExample("inline", open, "landsat"), "poliyoga"), null);
});

test("the active story and the progress within it are read separately", () => {
  const starts = [1000, 1800, 2500];
  assert.equal(activeStoryIndex(0, starts), 0);
  assert.equal(activeStoryIndex(1799, starts), 0);
  assert.equal(activeStoryIndex(1800, starts), 1);
  assert.equal(activeStoryIndex(9000, starts), 2);
  assert.equal(activeStoryIndex(500, []), 0);

  assert.equal(storyProgress(900, 1000, 1800), 0);
  assert.equal(storyProgress(1400, 1000, 1800), 0.5);
  assert.equal(storyProgress(4000, 1000, 1800), 1);
  assert.equal(storyProgress(1200, 1000, 1000), 0, "a story without length has no progress");

  // Scrolling through one story: the active project never changes while its progress keeps moving.
  const seen: number[] = [];
  for (let line = 1800; line < 2500; line += 70) {
    assert.equal(activeStoryIndex(line, starts), 1);
    seen.push(storyProgress(line, starts[1], starts[2]));
  }
  seen.slice(1).forEach((value, index) => assert.ok(value > seen[index]));
  assert.equal(seen[0], 0);
  assert.ok(seen[seen.length - 1] < 1);
});

test("two texts that stand in the same place are never on screen together", () => {
  // In each list, every text gives way to the next one in the same spot of the drawing.
  const sharedPlaces: [SceneId, string[]][] = [
    ["nl2map-remove", ["placeholder", "prompt"]],
    ["nl2map-remove", ["count-before", "count-after"]],
    ["nl2map-simplify", ["placeholder", "prompt"]],
    ["nl2map-simplify", ["count-before", "count-after"]],
    ["nl2map-aggregate", ["placeholder", "prompt"]],
    ["nl2map-aggregate", ["count-before", "count-after"]],
    ["se4g-locate", ["view-region", "view-town"]],
    ["se4g-indicator", ["panel-idle", "panel-title"]],
    ["poliyoga-reflow", ["links", "menu"]],
    ["poliyoga-reflow", ["width-wide", "width-medium", "width-narrow"]],
  ];
  for (const [id, keys] of sharedPlaces) {
    const opacity = (progress: number) => keys.map((key) => {
      const value = models[id](progress)[key]?.opacity;
      assert.equal(typeof value, "number", `${id} paints "${key}"`);
      return value as number;
    });
    for (const progress of forwards) {
      const shown = opacity(progress).filter((value) => value > 0.001);
      assert.ok(shown.length <= 1, `${id} shows ${keys.join(" and ")} together at ${progress.toFixed(3)}`);
    }
    // At every stop one of them is fully there: the first at the start, the last at the end.
    for (const stop of SCENE_STOPS) assert.equal(opacity(stop).filter((value) => value === 1).length, 1, `${id} ${keys.join("/")} at stop ${stop}`);
    assert.equal(opacity(0)[0], 1);
    assert.equal(opacity(1)[keys.length - 1], 1);
  }
});

test("the arrowhead of a line that is drawn on comes after the line, not with it", () => {
  for (const progress of forwards) {
    const frame = indicatorModel(progress);
    const drawn = 1 - Number(frame.connector["stroke-dashoffset"]) / DRAW_DASH;
    const head = Number(frame["connector-head"].opacity);
    // While less than half of the line is drawn there is no head; with the line complete the head is there.
    if (drawn < 0.5) assert.equal(head, 0, `head at ${progress.toFixed(3)} with ${drawn.toFixed(2)} of the line`);
  }
  assert.equal(indicatorModel(2 / 3)["connector-head"].opacity, 1);
  assert.equal(indicatorModel(1)["connector-head"].opacity, 1);
  assert.equal(indicatorModel(1 / 3)["connector-head"].opacity, 0);
});

test("the reading anchor follows its block when the blocks above it are recounted", () => {
  // An illustration is still loading: its placeholder is one block above the paragraph being read.
  const before = [block(-900), block(-700, 400), block(-40), block(96)];
  const anchor = pickReadingAnchor(before);
  assert.deepEqual(anchor, { index: 2, top: -40 });
  assert.ok(anchor);

  // In the new language the illustration has loaded: a figure, a title, four steps and two paragraphs
  // stand where one block stood, and the paragraph being read is now tenth in the list, 310 px lower.
  const after = [block(-900), block(-700, 700), ...Array.from({ length: 7 }, (_, index) => block(-650 + index * 80, 60)), block(270), block(406)];
  assert.equal(readingAnchorOffset(anchor, after), -610, "by position alone the page would jump to another block");
  assert.equal(readingAnchorOffset(movedReadingAnchor(anchor, 9), after), 310);
  // When the block is gone the earlier position is all that is left.
  assert.deepEqual(movedReadingAnchor(anchor, -1), anchor);
});
