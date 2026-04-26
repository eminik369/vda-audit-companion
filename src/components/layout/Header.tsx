'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Bell, Search } from 'lucide-react';
import { usePathname } from '@/i18n/routing';
import { Breadcrumbs, type BreadcrumbEntry } from '@/components/ui/Breadcrumbs';
import { Kbd } from '@/components/ui/Kbd';
import { LocaleSwitcher } from '@/components/ui/LocaleSwitcher';
import type { CurrentUser } from '@/lib/auth';
import { cn } from '@/lib/cn';
import { useShell } from './ShellProvider';
import { UserMenu } from './UserMenu';

export interface HeaderProps {
  user: Pick<CurrentUser, 'name' | 'email' | 'role' | 'plantCode' | 'department'>;
  unreadInsights: number;
}

// Map the first URL segment (after /[locale]/) to its nav translation key.
// Keep in sync with Sidebar.tsx.
const SEGMENT_TO_NAV_KEY: Record<string, string> = {
  dashboard: 'dashboard',
  audits: 'audits',
  findings: 'findings',
  'nc-capa': 'ncCapa',
  documents: 'documents',
  vision: 'vision',
  anomaly: 'anomaly',
  traceability: 'traceability',
  rca: 'rca',
  csr: 'csr',
  suppliers: 'suppliers',
  reports: 'reports',
  settings: 'settings',
};

function toCrumbs(pathname: string, tNav: ReturnType<typeof useTranslations<'nav'>>): BreadcrumbEntry[] {
  // `usePathname` from `@/i18n/routing` already strips the locale prefix.
  const clean = pathname.replace(/\/+$/, '');
  const parts = clean.split('/').filter(Boolean);
  if (parts.length === 0) {
    return [{ label: tNav('dashboard') }];
  }
  const crumbs: BreadcrumbEntry[] = [];
  let href = '';
  for (const part of parts) {
    href = `${href}/${part}`;
    const key = SEGMENT_TO_NAV_KEY[part];
    const label = key
      ? tNav(key as Parameters<typeof tNav>[0])
      : decodeURIComponent(part);
    crumbs.push({ label, href });
  }
  // Last crumb renders as the active page — strip href so Breadcrumbs
  // renders it in primary weight.
  if (crumbs.length > 0) {
    const last = crumbs[crumbs.length - 1];
    if (last) crumbs[crumbs.length - 1] = { label: last.label };
  }
  return crumbs;
}

/**
 * Top bar: breadcrumbs + global search trigger + quick actions.
 * Must stay exactly 48px tall so the sidebar logo row and header line up.
 */
export function Header({ user, unreadInsights }: HeaderProps) {
  const tNav = useTranslations('nav');
  const tApp = useTranslations('app');
  const pathname = usePathname();
  const { openCommandPalette } = useShell();

  const crumbs = useMemo(() => toCrumbs(pathname, tNav), [pathname, tNav]);

  return (
    <header
      className={cn(
        'sticky top-0 z-20 flex h-header items-center gap-4 border-b border-border bg-bg-surface px-6',
      )}
    >
      <div className="flex min-w-0 flex-1 items-center">
        <Breadcrumbs
          entries={crumbs}
          leading={
            <span className="label-caps-2xs text-fg-subtle">
              {tApp('short_name')}
            </span>
          }
        />
      </div>

      <button
        type="button"
        onClick={openCommandPalette}
        aria-label={tNav('commandPalette')}
        className={cn(
          'hidden h-8 w-[360px] items-center gap-2 rounded-sm border border-border bg-bg-sunken px-3',
          'font-sans text-sm text-fg-faint',
          'transition-colors duration-cmd ease-cmd hover:border-border-strong hover:text-fg-muted',
          'md:flex',
        )}
      >
        <Search aria-hidden className="h-4 w-4 text-fg-muted" />
        <span className="truncate">{tNav('search')}</span>
        <span className="ml-auto flex items-center gap-1">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={tNav('notifications')}
          className={cn(
            'relative flex h-8 w-8 items-center justify-center rounded-sm border border-transparent',
            'text-fg-muted transition-colors duration-cmd ease-cmd',
            'hover:border-border hover:bg-bg-hover hover:text-fg-primary',
          )}
        >
          <Bell aria-hidden className="h-4 w-4" />
          {unreadInsights > 0 && (
            <span
              aria-label={tNav('unreadInsights', { count: unreadInsights })}
              className={cn(
                'absolute -right-0.5 -top-0.5 flex h-3 min-w-3 items-center justify-center rounded-sm',
                'border border-bg-surface bg-accent px-1',
                'font-mono text-[8px] font-bold leading-none text-[hsl(220_13%_7%)]',
              )}
            >
              {unreadInsights > 9 ? '9+' : unreadInsights}
            </span>
          )}
        </button>

        <LocaleSwitcher compact />

        <UserMenu user={user} variant="compact" />
      </div>
    </header>
  );
}
