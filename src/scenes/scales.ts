/**
 * A colour between the two ends of a scale. The ends are colours of the theme (Scene.module.css), so a computed
 * colour changes with the theme by itself: nothing is worked out or painted again.
 */
export const colourBetween = (low: string, high: string, share: number) =>
  `color-mix(in srgb, var(--${high}) ${Math.round(Math.min(1, Math.max(0, share)) * 1000) / 10}%, var(--${low}))`;
