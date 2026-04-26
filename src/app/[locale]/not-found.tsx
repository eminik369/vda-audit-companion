import { Link } from '@/i18n/routing';

export default function NotFound() {
  return (
    <section className="flex h-full flex-col items-center justify-center gap-6 p-12 text-center">
      <div className="font-display text-[96px] font-bold leading-none text-accent">
        404
      </div>
      <div className="label-caps-2xs text-fg-subtle">
        · RESOURCE · NOT · FOUND ·
      </div>
      <p className="max-w-md text-sm text-fg-muted">
        La risorsa richiesta non esiste o è stata rimossa.
        <br />
        The requested resource does not exist or has been removed.
      </p>
      <Link
        href="/dashboard"
        className="rounded border border-border bg-bg-elevated px-4 py-2 text-xs font-medium text-fg-primary transition-colors hover:border-accent hover:text-accent"
      >
        → Dashboard
      </Link>
    </section>
  );
}
