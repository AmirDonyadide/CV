/** An arrow key moves a divider by a step that can be seen, as a share of the drawing's width; Page Up and Page Down leap. */
const KEY_STEP = 0.04;
const KEY_LEAP = 0.2;

/**
 * Where a divider at `share` of the drawing's width goes when a key is pressed on its slider: the
 * keys of a native slider, and one percent at a time with Shift. Any other key gives nothing.
 */
export function dividerAfterKey(key: string, shift: boolean, share: number): number | undefined {
  const step = shift ? 0.01 : KEY_STEP;
  switch (key) {
    case "ArrowRight":
    case "ArrowUp":
      return share + step;
    case "ArrowLeft":
    case "ArrowDown":
      return share - step;
    case "PageUp":
      return share + KEY_LEAP;
    case "PageDown":
      return share - KEY_LEAP;
    case "Home":
      return 0;
    case "End":
      return 1;
    default:
      return undefined;
  }
}
