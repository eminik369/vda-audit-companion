import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/cn';

export interface BreadcrumbEntry {
  label: string;
  /** If omitted, renders as the active (last) crumb. */
  href?: string;
}

export interface BreadcrumbsProps {
  entries: BreadcrumbEntry[];
  /** Optional leading tile (usually the app mark). */
  leading?: ReactNode;
  className?: string;
  separator?: ReactNode;
}

/**
 * Keyboard-friendly breadcrumb trail. Each crumb is a Link except for the
 * final one, which is rendered as a `<span>` with `aria-current="page"` and
 * monospaced typography (per design: last segment is always mono — typically
 * an ID/slug).
 */
export function Breadcrumbs({
  entries,
  leading,
  className,
  separator,
}: BreadcrumbsProps) {
  const sep = separator ?? (
    <ChevronRight aria-hidden className="h-3 w-3 text-fg-faint" />
  );

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn('flex items-center gap-2 text-xs text-fg-muted', className)}
    >
      {leading && (
        <>
          {leading}
          <span aria-hidden className="text-fg-faint">
            {sep}
          </span>
        </>
      )}
      <ol className="flex items-center gap-2">
        {entries.map((entry, idx) => {
          const isLast = idx === entries.length - 1;
          return (
            <li key={`${entry.label}-${idx}`} className="flex items-center gap-2">
              {entry.href && !isLast ? (
                <Link
                  href={entry.href}
                  className="truncate text-fg-muted transition-colors duration-cmd ease-cmd hover:text-fg-primary"
                >
                  {entry.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={cn(
                    'truncate',
                    isLast
                      ? 'font-mono tabular-nums font-medium text-fg-primary'
                      : 'text-fg-muted',
                  )}
                >
                  {entry.label}
                </span>
              )}
              {!isLast && <span aria-hidden>{sep}</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
