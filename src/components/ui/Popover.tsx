'use client';

import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/cn';

export interface PopoverProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'content'> {
  content: ReactNode;
  children: ReactElement;
  side?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  /** Controlled flag; omit for uncontrolled. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Close when clicking outside the popover container. Defaults to true. */
  dismissOnOutsideClick?: boolean;
}

const sideClasses: Record<NonNullable<PopoverProps['side']>, string> = {
  top: 'bottom-full mb-1.5',
  bottom: 'top-full mt-1.5',
  left: 'right-full mr-1.5',
  right: 'left-full ml-1.5',
};

const alignClasses: Record<
  NonNullable<PopoverProps['align']>,
  Record<'h' | 'v', string>
> = {
  start: { h: 'left-0', v: 'top-0' },
  center: { h: 'left-1/2 -translate-x-1/2', v: 'top-1/2 -translate-y-1/2' },
  end: { h: 'right-0', v: 'bottom-0' },
};

/**
 * Lightweight click-to-open popover. No portal — positioned absolutely
 * relative to the trigger. Dismisses on ESC or outside click.
 */
export function Popover({
  content,
  children,
  side = 'bottom',
  align = 'start',
  open: controlledOpen,
  onOpenChange,
  dismissOnOutsideClick = true,
  className,
  ...props
}: PopoverProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const id = useId();
  const rootRef = useRef<HTMLSpanElement | null>(null);

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (!dismissOnOutsideClick) return;
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, [open, dismissOnOutsideClick, setOpen]);

  const isHorizontal = side === 'left' || side === 'right';

  const triggerProps = {
    'aria-expanded': open,
    'aria-controls': id,
    'aria-haspopup': 'dialog' as const,
    onClick: (e: ReactMouseEvent) => {
      e.preventDefault();
      setOpen(!open);
    },
  };

  const trigger = isValidElement(children) ? cloneElement(children, triggerProps) : children;

  return (
    <span ref={rootRef} className={cn('relative inline-flex', className)} {...props}>
      {trigger}
      {open ? (
        <span
          id={id}
          role="dialog"
          className={cn(
            'absolute z-40 min-w-[200px]',
            'rounded-sm border border-border-strong bg-bg-elevated p-2 text-xs text-fg-primary',
            'shadow-[0_6px_24px_0_hsl(220_14%_5%/0.75)]',
            'animate-fadeIn',
            sideClasses[side],
            isHorizontal ? alignClasses[align].v : alignClasses[align].h,
          )}
        >
          {content}
        </span>
      ) : null}
    </span>
  );
}
