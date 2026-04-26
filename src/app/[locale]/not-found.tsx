import { getLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';

export default async function NotFound() {
  let locale = 'it';
  try {
    locale = await getLocale();
  } catch {
    /* defaults */
  }
  const isEn = locale === 'en';
  const heading = isEn ? '· RESOURCE · NOT · FOUND ·' : '· RISORSA · NON · TROVATA ·';
  const message = isEn
    ? 'The requested resource does not exist or has been removed.'
    : 'La risorsa richiesta non esiste o è stata rimossa.';

  return (
    <section className="flex h-full flex-col items-center justify-center gap-6 p-12 text-center">
      <div className="font-display text-[96px] font-bold leading-none text-accent">
        404
      </div>
      <div className="label-caps-2xs text-fg-subtle">{heading}</div>
      <p className="max-w-md text-sm text-fg-muted">{message}</p>
      <Link
        href="/dashboard"
        className="rounded border border-border bg-bg-elevated px-4 py-2 text-xs font-medium text-fg-primary transition-colors hover:border-accent hover:text-accent"
      >
        → Dashboard
      </Link>
    </section>
  );
}
