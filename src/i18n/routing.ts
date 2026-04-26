import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

/**
 * Locale routing configuration for AI Quality & Audit Companion.
 * - `it`: Italian (default) — primary language for internal operators and Italian plants.
 * - `en`: English — fallback for OEM exchange, auditor reports, and non-IT users.
 *
 * Navigation helpers returned by `createNavigation` must be used in place of
 * `next/link` / `next/navigation` so that the active locale prefix stays in
 * the URL (`localePrefix: 'always'`).
 */
export const routing = defineRouting({
  locales: ['it', 'en'],
  defaultLocale: 'it',
  localePrefix: 'always',
});

export type AppLocale = (typeof routing.locales)[number];

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
