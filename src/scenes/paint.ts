import { round, type NodeFrame, type SceneFrame } from "./progress.ts";

/** Attribute on every node a scene paints; its value is the node's key in the frame. */
export const NODE_ATTRIBUTE = "data-node";

type Paintable = (HTMLElement | SVGElement) & ElementCSSInlineStyle;

const printed = (value: string | number) => (typeof value === "number" ? String(round(value)) : value);

function apply(element: Paintable, name: string, value: string) {
  if (name === "opacity") element.style.opacity = value;
  else if (name === "text") element.textContent = value;
  else if (name.startsWith("--")) element.style.setProperty(name, value);
  // An SVG transform is an attribute in drawing units; an HTML one is a style.
  else if (name === "transform" && element instanceof HTMLElement) element.style.transform = value;
  else element.setAttribute(name, value);
}

/** The painted nodes inside a scene root, by key. Collected once per mount. */
export function collectNodes(root: Element): Map<string, Paintable[]> {
  const nodes = new Map<string, Paintable[]>();
  root.querySelectorAll<Paintable>(`[${NODE_ATTRIBUTE}]`).forEach((element) => {
    const key = element.getAttribute(NODE_ATTRIBUTE) ?? "";
    const list = nodes.get(key);
    if (list) list.push(element);
    else nodes.set(key, [element]);
  });
  return nodes;
}

/**
 * Writes a frame to the DOM. Values that did not change since the last paint
 * are skipped, so scrubbing touches only the attributes in motion.
 */
export function paintFrame(nodes: Map<string, Paintable[]>, written: Map<string, string>, frame: SceneFrame) {
  for (const key in frame) {
    const targets = nodes.get(key);
    if (!targets) continue;
    const attributes = frame[key];
    for (const name in attributes) {
      const value = printed(attributes[name]);
      const slot = `${key}|${name}`;
      if (written.get(slot) === value) continue;
      written.set(slot, value);
      for (const target of targets) apply(target, name, value);
    }
  }
}

const camelCase = (name: string) =>
  name.startsWith("data-") || name.startsWith("aria-") ? name : name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

/**
 * React props for a node's first render, from the same frame the painter uses.
 * `html` puts a transform in the style, as the painter does for HTML elements.
 */
export function nodeProps(key: string, attributes: NodeFrame | undefined, html = false): Record<string, unknown> {
  const props: Record<string, unknown> = { [NODE_ATTRIBUTE]: key };
  if (!attributes) return props;
  const style: Record<string, string> = {};
  for (const name in attributes) {
    const value = printed(attributes[name]);
    if (name === "opacity") style.opacity = value;
    else if (name === "text") props.children = value;
    else if (name.startsWith("--")) style[name] = value;
    else if (name === "transform" && html) style.transform = value;
    else props[camelCase(name)] = value;
  }
  if (Object.keys(style).length > 0) props.style = style;
  return props;
}
