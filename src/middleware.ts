import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

/**
 * next-intl middleware — negotiates locale from URL / Accept-Language header /
 * NEXT_LOCALE cookie and rewrites bare paths to locale-prefixed URLs.
 *
 * The matcher skips:
 * - /api/* (server route handlers shouldn't be redirected)
 * - /_next/*, /_vercel/* (framework / platform internals)
 * - Any request that looks like a file (contains a "." — favicon, static assets, ...)
 */
export default createMiddleware(routing);

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
