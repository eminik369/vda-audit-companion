'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Factory, LogOut, User as UserIcon } from 'lucide-react';
import type { CurrentUser } from '@/lib/auth';
import { cn } from '@/lib/cn';

export interface UserMenuProps {
  user: Pick<CurrentUser, 'name' | 'email' | 'role' | 'plantCode' | 'department'>;
  /** Visual variant — `bar` renders the full sidebar footer, `compact` the header icon trigger. */
  variant?: 'bar' | 'compact';
  className?: string;
}

function initialsOf(name: string): string {
  const parts = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (parts.length === 0) return '??';
  return parts.map((p) => p[0]?.toUpperCase() ?? '').join('');
}

/**
 * Small popover opened by clicking the user card (sidebar bottom) or the
 * header avatar trigger. Contains two demo-only actions (switch plant,
 * log out). Closes on Escape or outside click.
 */
export function UserMenu({ user, variant = 'bar', className }: UserMenuProps) {
  const tAuth = useTranslations('auth');
  const tSettings = useTranslations('settings.plant');
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (ev: MouseEvent) => {
      if (!rootRef.current?.contains(ev.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('mousedown', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const initials = initialsOf(user.name);

  return (
    <div
      ref={rootRef}
      className={cn('relative', className)}
      data-variant={variant}
    >
      {variant === 'bar' ? (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="menu"
          aria-expanded={open}
          className={cn(
            'flex w-full items-center gap-3 rounded-sm border border-transparent px-3 py-2 text-left',
            'transition-colors duration-cmd ease-cmd',
            'hover:border-border hover:bg-bg-hover',
            open && 'border-border bg-bg-hover',
          )}
        >
          <span
            aria-hidden
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-border bg-bg-elevated font-mono text-xs font-semibold text-fg-primary"
          >
            {initials}
          </span>
          <span className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="truncate text-sm font-medium text-fg-primary">
              {user.name}
            </span>
            <span className="truncate text-2xs uppercase tracking-[0.08em] text-fg-subtle">
              {user.role} · {user.plantCode ?? tSettings('plantCode')}
            </span>
          </span>
        </button>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={user.name}
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-sm border border-border bg-bg-elevated',
            'font-mono text-xs font-semibold text-fg-primary',
            'transition-colors duration-cmd ease-cmd hover:border-border-strong hover:bg-bg-hover',
            open && 'border-border-strong bg-bg-hover',
          )}
        >
          {initials}
        </button>
      )}

      {open && (
        <div
          role="menu"
          className={cn(
            'absolute z-40 w-[240px] rounded-md border border-border-strong bg-bg-elevated shadow-lg',
            variant === 'bar' ? 'bottom-full left-0 mb-2' : 'right-0 top-full mt-2',
            'animate-fadeIn',
          )}
        >
          <div className="flex flex-col gap-1 border-b border-border-subtle p-3">
            <span className="truncate text-sm font-medium text-fg-primary">
              {user.name}
            </span>
            <span className="truncate font-mono text-2xs text-fg-muted">
              {user.email}
            </span>
            <span className="label-caps-2xs text-fg-subtle">
              {user.role}
              {user.department ? ` · ${user.department}` : ''}
            </span>
          </div>
          <div className="flex flex-col p-1">
            <button
              type="button"
              role="menuitem"
              className={cn(
                'flex h-8 items-center gap-2 rounded-sm px-2 text-sm text-fg-muted',
                'transition-colors duration-cmd ease-cmd hover:bg-bg-hover hover:text-fg-primary',
              )}
            >
              <UserIcon aria-hidden className="h-3.5 w-3.5" />
              <span className="truncate">{tAuth('continueAs', { name: user.name })}</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className={cn(
                'flex h-8 items-center gap-2 rounded-sm px-2 text-sm text-fg-muted',
                'transition-colors duration-cmd ease-cmd hover:bg-bg-hover hover:text-fg-primary',
              )}
            >
              <Factory aria-hidden className="h-3.5 w-3.5" />
              <span className="truncate">{tSettings('title')}</span>
              <span className="ml-auto font-mono text-2xs text-fg-subtle">
                {user.plantCode ?? '—'}
              </span>
            </button>
          </div>
          <div className="border-t border-border-subtle p-1">
            <button
              type="button"
              role="menuitem"
              className={cn(
                'flex h-8 w-full items-center gap-2 rounded-sm px-2 text-sm text-fg-muted',
                'transition-colors duration-cmd ease-cmd hover:bg-bg-hover hover:text-fg-primary',
              )}
            >
              <LogOut aria-hidden className="h-3.5 w-3.5" />
              <span>{tAuth('signOut')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
