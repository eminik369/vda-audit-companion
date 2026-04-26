'use client';

import { MoreHorizontal } from 'lucide-react';
import { type ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Small, internal helpers for `DataTable`. Split out to keep the main file
 * under the 300-line cap without impacting the public API.
 */

export function SortArrow({ direction }: { direction: 'asc' | 'desc' | null }) {
  if (!direction) {
    return (
      <span aria-hidden="true" className="inline-block h-2.5 w-2.5 text-fg-faint">
        <svg viewBox="0 0 8 8" className="h-2.5 w-2.5">
          <path d="M4 1 L7 5 H1 Z" fill="currentColor" opacity="0.3" />
        </svg>
      </span>
    );
  }
  const rotation = direction === 'desc' ? 'rotate-180' : '';
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block h-2.5 w-2.5 text-accent', rotation)}
    >
      <svg viewBox="0 0 8 8" className="h-2.5 w-2.5">
        <path d="M4 1 L7 5 H1 Z" fill="currentColor" />
      </svg>
    </span>
  );
}

export function RowActionButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Row actions"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        'inline-flex h-6 w-6 items-center justify-center rounded-sm text-fg-subtle',
        'transition-opacity duration-cmd ease-cmd',
        'opacity-0 hover:bg-bg-hover hover:text-fg-primary',
        'group-hover:opacity-100 focus:opacity-100',
      )}
    >
      <MoreHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  );
}

export function ShimmerCell({ colSpan }: { colSpan: number }) {
  return (
    <tr className="h-11 border-b border-border-subtle">
      <td colSpan={colSpan} className="px-3">
        <div className="h-3 w-full animate-shimmer rounded-sm bg-[linear-gradient(90deg,hsl(220_11%_13%)_0%,hsl(220_11%_16%)_50%,hsl(220_11%_13%)_100%)] bg-[length:200%_100%]" />
      </td>
    </tr>
  );
}

export function EmptyCell({
  colSpan,
  empty,
}: {
  colSpan: number;
  empty?: ReactNode;
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-3 py-12 text-center">
        {empty ?? <span className="text-sm text-fg-subtle">No rows</span>}
      </td>
    </tr>
  );
}
