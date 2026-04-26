import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

/**
 * Resolve the active locale + messages for every incoming request.
 *
 * next-intl calls this during React Server Component rendering and passes the
 * locale inferred from the URL segment. If the URL carries an unsupported
 * locale we fall back to the configured default (`it`) rather than throwing,
 * so deep links / demo bookmarks degrade gracefully.
 */
export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  if (!locale || !routing.locales.includes(locale as (typeof routing.locales)[number])) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
