import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Popover } from './Popover';

export interface ClauseChipProps extends HTMLAttributes<HTMLSpanElement> {
  /** Clause reference label, e.g. "IATF 9.2.2.4" or "VDA 6.5 §3.2". */
  refText: string;
  /**
   * If provided, wraps the chip in a Popover that reveals this content on
   * click. When absent, the chip is render-only (server-component safe).
   */
  popoverContent?: ReactNode;
}

/**
 * Mono chip for clause references. Hairline border, sharp corners, muted text
 * that brightens on hover. Optionally wraps a `Popover` showing full clause text.
 */
export const ClauseChip = forwardRef<HTMLSpanElement, ClauseChipProps>(
  function ClauseChip({ className, refText, popoverContent, ...props }, ref) {
    const chip = (
      <span
        ref={ref}
        className={cn(
          'inline-flex h-5 select-none items-center gap-1 rounded-sm border border-border bg-bg-sunken px-1.5 font-mono text-xs text-fg-muted',
          'transition-colors duration-cmd ease-cmd',
          'hover:border-accent-muted hover:text-fg-primary',
          className,
        )}
        {...props}
      >
        {refText}
      </span>
    );

    if (!popoverContent) return chip;

    return (
      <Popover
        align="start"
        side="bottom"
        content={
          <div className="flex max-w-[320px] flex-col gap-1">
            <span className="label-caps text-fg-subtle">{refText}</span>
            <div className="text-xs text-fg-primary">{popoverContent}</div>
          </div>
        }
      >
        <button
          type="button"
          className="inline-flex items-center focus:outline-none"
        >
          {chip}
        </button>
      </Popover>
    );
  },
);
