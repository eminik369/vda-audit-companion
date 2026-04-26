'use client';

import type { ComponentProps, ReactNode } from 'react';
import { Link, usePathname } from '@/i18n/routing';
import { cn } from '@/lib/cn';
import { CountBadge } from './CountBadge';

export interface NavItemProps {
  href: ComponentProps<typeof Link>['href'];
  label: string;
  icon: ReactNode;
  /** Optional count badge value (unread / open count). */
  count?: number;
  /** Force collapsed / rail appearance (icon-only). */
  collapsed?: boolean;
  /** Match the pathname exactly instead of prefix-matching. */
  exact?: boolean;
}

/**
 * Left-rail sidebar navigation row. Locale-aware active detection via
 * next-intl's `usePathname`. An active row renders a 2px accent bar on the
 * left edge plus a 20% tinted accent-faint background and primary fg.
 */
export function NavItem({
  href,
  label,
  icon,
  count,
  collapsed = false,
  exact = false,
}: NavItemProps) {
  const pathname = usePathname();
  const target = typeof href === 'string' ? href : String(href);
  const active = exact
    ? pathname === target
    : pathname === target || pathname.startsWith(`${target}/`);

  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group relative flex h-8 items-center gap-3 rounded-sm pr-2 text-sm',
        'transition-colors duration-cmd ease-cmd',
        collapsed ? 'justify-center pl-0' : 'pl-3',
        active
          ? 'bg-accent-faint/20 text-fg-primary font-medium'
          : 'text-fg-muted hover:bg-bg-hover hover:text-fg-primary',
      )}
    >
      {active && (
        <span
          aria-hidden
          className="absolute left-0 top-1 h-6 w-[2px] rounded-r-sm bg-accent"
        />
      )}
      <span
        aria-hidden
        className={cn(
          'inline-flex h-4 w-4 shrink-0 items-center justify-center',
          active ? 'text-accent' : 'text-fg-muted group-hover:text-fg-primary',
        )}
      >
        {icon}
      </span>
      {!collapsed && (
        <>
          <span className="truncate font-sans">{label}</span>
          {typeof count === 'number' && count > 0 ? (
            <span className="ml-auto">
              <CountBadge
                value={count}
                max={99}
                className={cn(
                  active && 'border-accent/60 bg-accent/10 text-accent',
                )}
              />
            </span>
          ) : null}
        </>
      )}
    </Link>
  );
}
