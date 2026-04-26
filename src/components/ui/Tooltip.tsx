'use client';

import {
  cloneElement,
  isValidElement,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/cn';

export interface TooltipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'content'> {
  content: ReactNode;
  children: ReactElement;
  /** Position relative to the trigger. Defaults to "top". */
  side?: 'top' | 'bottom' | 'left' | 'right';
  /** Hover delay before revealing (ms). Defaults to 200. */
  delay?: number;
  /** Disable the tooltip entirely. */
  disabled?: boolean;
}

const sideClasses: Record<NonNullable<TooltipProps['side']>, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-1.5',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-1.5',
  left: 'right-full top-1/2 -translate-y-1/2 mr-1.5',
  right: 'left-full top-1/2 -translate-y-1/2 ml-1.5',
};

/**
 * Simple CSS tooltip. Shows on hover/focus after `delay` ms. Uses a
 * timer-controlled React state instead of an extra library; a `describedby`
 * id is propagated to the trigger for a11y.
 */
export function Tooltip({
  content,
  children,
  side = 'top',
  delay = 200,
  disabled = false,
  className,
  ...props
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const id = useId();

  const schedule = (v: boolean) => {
    if (timer.current) clearTimeout(timer.current);
    if (disabled) return;
    if (v) {
      timer.current = setTimeout(() => setOpen(true), delay);
    } else {
      setOpen(false);
    }
  };

  const triggerProps = {
    'aria-describedby': open ? id : undefined,
    onMouseEnter: () => schedule(true),
    onMouseLeave: () => schedule(false),
    onFocus: () => schedule(true),
    onBlur: () => schedule(false),
  };

  const trigger = isValidElement(children) ? cloneElement(children, triggerProps) : children;

  return (
    <span className={cn('relative inline-flex', className)} {...props}>
      {trigger}
      {open && !disabled ? (
        <span
          role="tooltip"
          id={id}
          className={cn(
            'pointer-events-none absolute z-40 whitespace-nowrap',
            'rounded-sm border border-border-strong bg-bg-elevated px-2 py-1 text-2xs text-fg-primary',
            'shadow-[0_4px_12px_0_hsl(220_14%_5%/0.7)]',
            'animate-fadeIn',
            sideClasses[side],
          )}
        >
          {content}
        </span>
      ) : null}
    </span>
  );
}
