import { useRef, type PointerEvent } from "react";

interface DividerDragOptions {
  /** The box the divider moves in, as it is on screen now. */
  box: () => DOMRect | undefined;
  /** Where the divider stands, as a share of the box's width from its left edge. */
  position: () => number;
  /** Puts the divider at a share of the box's width. */
  moveTo: (position: number) => void;
  /** Called once when a pointer takes the divider. */
  onTake?: () => void;
}

/** A finger has to move this far sideways before it takes the divider; until then the page may still scroll. */
const TOUCH_SLOP = 6;

/**
 * Pointer handlers for a drawing with a divider that is moved sideways. Spread
 * them on the element the drawing fills, and give that element
 * `touch-action: pan-y`. A mouse or a pen takes the divider where it is
 * pressed and it follows the pointer. A finger may be about to scroll the
 * page, so it takes the divider only once it has moved sideways, and then
 * moves it from where it stands instead of making it jump to the finger.
 * While the divider is held the element carries `data-dragging`.
 */
export function useDividerDrag({ box, position, moveTo, onTake }: DividerDragOptions) {
  const pointer = useRef<{ id: number; startX: number; startPosition: number; dragging: boolean } | null>(null);

  const under = (clientX: number) => {
    const rect = box();
    return rect && rect.width > 0 ? (clientX - rect.left) / rect.width : position();
  };

  const onPointerDown = (event: PointerEvent<Element>) => {
    if (event.button !== 0) return;
    const direct = event.pointerType !== "touch";
    pointer.current = { id: event.pointerId, startX: event.clientX, startPosition: position(), dragging: direct };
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
      if (Math.abs(event.clientX - state.startX) < TOUCH_SLOP) return;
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

  return { onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end, onLostPointerCapture: end };
}
