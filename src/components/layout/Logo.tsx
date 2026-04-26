import { cn } from '@/lib/cn';

export interface LogoProps {
  /** Hide the two-line textual lockup — used in rail / collapsed sidebar. */
  collapsed?: boolean;
  className?: string;
  /** Explicit accessible label; defaults to "AI Quality & Audit Companion". */
  ariaLabel?: string;
}

/**
 * Stenciled app mark — two 24x24 tiles with "A" and "Q" letters, optionally
 * followed by a two-line uppercase lockup:
 *
 *   AUDIT · QUALITY
 *   COMPANION
 *
 * Used inside the sidebar top-left, 48px tall so it aligns with the header.
 */
export function Logo({ collapsed = false, className, ariaLabel }: LogoProps) {
  return (
    <div
      role="img"
      aria-label={ariaLabel ?? 'AI Quality & Audit Companion'}
      className={cn('flex items-center gap-2', className)}
    >
      <div className="flex items-center gap-1">
        <span
          aria-hidden
          className={cn(
            'flex h-6 w-6 items-center justify-center rounded-sm',
            'border border-border bg-bg-elevated',
            'font-display text-sm font-bold leading-none text-accent',
          )}
        >
          A
        </span>
        <span
          aria-hidden
          className={cn(
            'flex h-6 w-6 items-center justify-center rounded-sm',
            'border border-border bg-bg-elevated',
            'font-display text-sm font-bold leading-none text-accent',
          )}
        >
          Q
        </span>
      </div>
      {!collapsed && (
        <div
          aria-hidden
          className="flex flex-col gap-0.5 leading-none"
        >
          <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-fg-primary">
            Audit · Quality
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-fg-muted">
            Companion
          </span>
        </div>
      )}
    </div>
  );
}
