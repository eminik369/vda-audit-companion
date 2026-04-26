'use client';

import { useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';
import { routing, type AppLocale } from '@/i18n/routing';
import { cn } from '@/lib/cn';

interface LocaleSwitcherProps {
  className?: string;
  /** If true, render as compact icon-style toggle (for sidebar-collapsed states). */
  compact?: boolean;
}

/**
 * Toggles the active UI language between Italian and English while preserving
 * the current URL path. Uses `next-intl/routing`'s `usePathname`/`useRouter`
 * so the locale prefix is rewritten transparently.
 *
 * Visually: mono-styled segmented control with two buttons, matches the
 * telemetry-rail aesthetic of the rest of the shell.
 */
export function LocaleSwitcher({ className, compact = false }: LocaleSwitcherProps) {
  const t = useTranslations('settings.language');
  const active = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleSwitch = (next: AppLocale) => {
    if (next === active) return;
    startTransition(() => {
      router.replace(pathname, { locale: next, scroll: false });
    });
  };

  return (
    <div
      role="group"
      aria-label={t('switcher_aria')}
      className={cn(
        'inline-flex items-center gap-0 rounded-md border border-border bg-bg-surface p-0.5 font-mono text-xs',
        isPending && 'opacity-70',
        className,
      )}
    >
      {routing.locales.map((code) => {
        const isActive = code === active;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={isActive}
            onClick={() => handleSwitch(code)}
            disabled={isPending}
            className={cn(
              'rounded-[4px] px-2 py-1 uppercase tracking-wider transition-colors duration-[140ms] ease-out',
              isActive
                ? 'bg-bg-elevated text-fg-primary shadow-inner'
                : 'text-fg-muted hover:text-fg-primary hover:bg-bg-hover',
              compact && 'px-1.5 py-0.5 text-2xs',
            )}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}
