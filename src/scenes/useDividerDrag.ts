import { useRef, type MouseEvent, type PointerEvent } from "react";

interface DividerDragOptions {
  /** The box the divider moves in, as it is on screen now. */
  box: () => DOMRect | undefined;
  /** Where the divider stands, as a share of the box's width from its left edge. */
  position: () => number;
  /** Puts the divider at a share of the box's width. */
  moveTo: (position: number) => void;
  /**
   * Notes the state the divider is in and returns a function that puts it back, for a touch the
   * browser takes back. Without it the divider is put back by its position.
   */
  remember?: () => () => void;
  /** Called once when a pointer takes the divider. */
  onTake?: () => void;
}

/** A finger has to move this far sideways, and further sideways than down, before it takes the divider; until then the page may still scroll. */
const TOUCH_SLOP = 6;

/**
 * Pointer handlers for a drawing with a divider that is moved sideways. Spread
 * them on the element the drawing fills, and give that element
 * `touch-action: pan-y`. A mouse or a pen takes the divider where it is
 * pressed and it follows the pointer. A finger may be about to scroll the
 * page, so it takes the divider only once it has moved sideways, and then
 * moves it from where it stands instead of making it jump to the finger. A tap
 * puts it where it lands, so every place can be reached without dragging.
 * While the divider is held the element carries `data-dragging`.
 */
export function useDividerDrag({ box, position, moveTo, remember, onTake }: DividerDragOptions) {
  const pointer = useRef<{ id: number; startX: number; startY: number; startPosition: number; dragging: boolean; touch: boolean; putBack: () => void } | null>(null);

  // Set between the end of a touch that did not move and the click the browser makes of it, if it was a tap.
  const touched = useRef(false);

  const under = (clientX: number) => {
    const rect = box();
    return rect && rect.width > 0 ? (clientX - rect.left) / rect.width : position();
  };

  const onPointerDown = (event: PointerEvent<Element>) => {
    if (event.button !== 0) return;
    const direct = event.pointerType !== "touch";
    touched.current = false;
    const startPosition = position();
    pointer.current = {
      id: event.pointerId, startX: event.clientX, startY: event.clientY, startPosition, dragging: direct, touch: !direct,
      putBack: remember?.() ?? (() => moveTo(startPosition)),
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (!direct) return;
    onTake?.();
    event.currentTarget.setAttribute("data-dragging", "");
    moveTo(under(event.clientX));
  };

  const onPointerMove = (event: PointerEvent<Element>) => {
    const state = pointer.current;
    if (!state || state.id !== event.pointerId) return;
    if (!state.dragging) {
      const across = Math.abs(event.clientX - state.startX);
      // A finger that moves more down than across is scrolling the page, however far it drifts sideways.
      if (across < TOUCH_SLOP || across <= Math.abs(event.clientY - state.startY)) return;
      state.dragging = true;
      state.startX = event.clientX;
      onTake?.();
      event.currentTarget.setAttribute("data-dragging", "");
    }
    if (event.pointerType === "touch") {
      const width = box()?.width ?? 0;
      if (width > 0) moveTo(state.startPosition + (event.clientX - state.startX) / width);
    } else {
      moveTo(under(event.clientX));
    }
  };

  const end = (event: PointerEvent<Element>) => {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    event.currentTarget.removeAttribute("data-dragging");
  };
  const release = (event: PointerEvent<Element>) => {
    const state = pointer.current;
    touched.current = state?.id === event.pointerId && state.touch && !state.dragging;
    end(event);
  };
  // No click follows a touch that scrolled the page, stopped it or was held.
  const onClick = (event: MouseEvent<Element>) => {
    if (!touched.current) return;
    touched.current = false;
    onTake?.();
    moveTo(under(event.clientX));
  };
  // The browser takes a touch back when it turns out to scroll the page: the divider returns to where it stood.
  const cancel = (event: PointerEvent<Element>) => {
    const state = pointer.current;
    if (state?.id === event.pointerId && state.touch && state.dragging) state.putBack();
    end(event);
  };

  return { onPointerDown, onPointerMove, onPointerUp: release, onPointerCancel: cancel, onLostPointerCapture: end, onClick };
}
