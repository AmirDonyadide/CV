import { gsap } from "./loadGsap";
import { followStep } from "./scrollTrack";

/** Seconds a scene takes to catch up with the scroll position: long enough to join two wheel notches, short enough to feel attached. */
export const FOLLOW_SETTLE = 0.3;

export interface Follower {
  /** Moves towards `target` over the settling time. */
  to(target: number): void;
  /** Takes `target` at once: after a layout change, a jump, or when another scene takes over. */
  jump(target: number): void;
  value(): number;
  kill(): void;
}

/**
 * A value that follows the scroll position. A mouse wheel moves the page in
 * steps; the follower turns them into one continuous move. It runs on GSAP's
 * ticker only while it has a gap to close, so an idle page does no work.
 */
export function createFollower(apply: (value: number) => void, settle = FOLLOW_SETTLE): Follower {
  let value = 0;
  let target = 0;
  let running = false;

  const tick = (_time: number, deltaTime: number) => {
    value = followStep(value, target, deltaTime / 1000, settle);
    apply(value);
    if (value === target) stop();
  };
  const stop = () => {
    if (!running) return;
    running = false;
    gsap.ticker.remove(tick);
  };

  return {
    to(next) {
      target = next;
      if (value === target || running) return;
      running = true;
      gsap.ticker.add(tick);
    },
    jump(next) {
      stop();
      target = next;
      value = next;
      apply(value);
    },
    value: () => value,
    kill: stop,
  };
}
