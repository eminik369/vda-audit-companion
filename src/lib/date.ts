import 'server-only';

import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { enUS, it } from 'date-fns/locale';

import type { Locale } from './enums';

/**
 * Map our app locales ("it" | "en") to the date-fns locale objects used
 * by `format` / `formatDistanceToNow`. Italian is the default.
 */
const LOCALE_MAP = {
  it,
  en: enUS,
} as const;

export function dfLocale(locale: Locale) {
  return LOCALE_MAP[locale] ?? it;
}

/**
 * Format a Date/ISO-string/ms-number in the user's locale. `pattern`
 * uses date-fns tokens — "PPP" renders as "17 aprile 2026" in IT and
 * "April 17th, 2026" in EN.
 */
export function fmt(
  input: Date | string | number,
  pattern: string = 'PPP',
  locale: Locale = 'it',
): string {
  const d =
    input instanceof Date
      ? input
      : typeof input === 'string'
      ? parseISO(input)
      : new Date(input);
  return format(d, pattern, { locale: dfLocale(locale) });
}

/**
 * Relative distance ("3 giorni fa" / "3 days ago"). Used by dashboard
 * feeds and activity logs.
 */
export function fmtRelative(
  input: Date | string | number,
  locale: Locale = 'it',
): string {
  const d =
    input instanceof Date
      ? input
      : typeof input === 'string'
      ? parseISO(input)
      : new Date(input);
  return formatDistanceToNow(d, {
    addSuffix: true,
    locale: dfLocale(locale),
  });
}

/**
 * Short ISO date for audit packages ("2026-04-17").
 */
export function fmtIsoDate(input: Date | string | number): string {
  const d =
    input instanceof Date
      ? input
      : typeof input === 'string'
      ? parseISO(input)
      : new Date(input);
  return format(d, 'yyyy-MM-dd');
}

/**
 * Short time ("10:00") for checklist headers.
 */
export function fmtTime(
  input: Date | string | number,
  locale: Locale = 'it',
): string {
  const d =
    input instanceof Date
      ? input
      : typeof input === 'string'
      ? parseISO(input)
      : new Date(input);
  return format(d, 'HH:mm', { locale: dfLocale(locale) });
}
