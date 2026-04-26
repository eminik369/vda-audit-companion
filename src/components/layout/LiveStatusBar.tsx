import { useLocale, useTranslations } from 'next-intl';
import type { CurrentUser } from '@/lib/auth';
import { cn } from '@/lib/cn';


export interface LiveStatusBarProps {
  user: Pick<CurrentUser, 'plantCode' | 'department'>;
  /** ISO timestamp captured at render time, passed from the server layout so
   *  hydration stays stable. */
  renderedAt: string;
}

const SOURCES = ['MES', 'ERP', 'QMS', 'CAQ'] as const;

const LOCALE_LABELS: Record<string, { country: string; locale: string }> = {
  it: { country: 'IT', locale: 'it-IT' },
  en: { country: 'EN', locale: 'en-GB' },
};

/**
 * 24px tall telemetry footer. Always-mounted so any surface reading the shell
 * gets consistent chrome. Font is mono + tabular-nums for stable glyph width.
 */
export function LiveStatusBar({ user, renderedAt }: LiveStatusBarProps) {
  const t = useTranslations('status');
  const locale = useLocale();
  const label = LOCALE_LABELS[locale] ?? LOCALE_LABELS['it']!;

  const plantCode = user.plantCode ?? 'WOB';
  const department = user.department ?? 'QA';

  // Compact ISO stamp: 2026-04-17T17:24Z — we render the full ISO stamp inside
  // a <time> element so screen-readers can read the real datetime.
  const iso = renderedAt;
  const pretty = iso.replace('T', ' ').replace(/\..+$/, '').replace(/Z$/, ' Z');

  return (
    <footer
      role="contentinfo"
      className={cn(
        'h-footbar shrink-0 border-t border-border-subtle bg-bg-sunken px-6',
        'flex items-center justify-between font-mono text-2xs tabular-nums text-fg-muted',
      )}
    >
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5">
          <span
            aria-hidden
            className="h-1.5 w-1.5 rounded-full bg-status-success animate-pulseSubtle"
          />
          <span className="uppercase tracking-[0.08em] text-fg-muted">
            {t('connected')}
          </span>
        </span>
        <span aria-hidden className="text-fg-faint">
          ·
        </span>
        <span className="flex items-center gap-2 text-fg-subtle">
          {SOURCES.map((src, idx) => (
            <span key={src} className="flex items-center gap-2">
              <span className="text-fg-muted">{src}</span>
              {idx < SOURCES.length - 1 && (
                <span aria-hidden className="text-fg-faint">
                  ·
                </span>
              )}
            </span>
          ))}
        </span>
      </div>

      <div className="hidden items-center gap-2 sm:flex">
        <span className="label-caps-2xs text-fg-subtle">
          {t('lastSync')}
        </span>
        <time
          dateTime={iso}
          className="text-fg-muted"
        >
          {pretty}
        </time>
      </div>

      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className={cn(
            'inline-flex h-3.5 w-3.5 items-center justify-center rounded-sm',
            'border border-border bg-bg-elevated text-fg-primary',
            'font-display text-[9px] font-bold uppercase leading-none',
          )}
        >
          {label.country}
        </span>
        <span className="text-fg-subtle">·</span>
        <span className="uppercase tracking-[0.08em]">
          PLANT·{plantCode}
        </span>
        <span aria-hidden className="text-fg-faint">
          ·
        </span>
        <span className="uppercase tracking-[0.08em]">
          {department}
        </span>
      </div>
    </footer>
  );
}
