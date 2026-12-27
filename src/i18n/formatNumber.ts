import type { Locale } from "../sections/Hero/hero.types.ts";
import { localeLanguageTags } from "./routing.ts";

/**
 * Formats a displayed number with the page locale's decimal and grouping separators.
 * `fractionDigits` fixes the printed precision, so a localized value keeps the precision of its source.
 */
export function formatNumber(value: number, locale: Locale, fractionDigits = 0): string {
  return new Intl.NumberFormat(localeLanguageTags[locale], {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })
    .format(value)
    .replace("-", "−");
}
