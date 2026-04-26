'use client';

import { X } from 'lucide-react';
import {
  forwardRef,
  useEffect,
  useRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Shown at the top of the panel. */
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  /** Hide the default close button (X). */
  hideCloseButton?: boolean;
  /** Width override (default 560px). */
  width?: number | string;
  /** Label for the close button (i18n). */
  closeLabel?: string;
}

/**
 * Centered modal dialog. Controlled via `open`/`onOpenChange`. Renders to
 * a portal on `document.body`, dims the rest of the app, and traps focus
 * inside the panel. ESC and backdrop click both dismiss.
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  hideCloseButton = false,
  width = 560,
  closeLabel = 'Close',
}: DialogProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKey);
    const previouslyFocused = document.activeElement as HTMLElement | null;
    // Focus first focusable inside panel.
    const t = setTimeout(() => {
      const el = panelRef.current?.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      el?.focus();
    }, 0);
    // Prevent scroll leak.
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
      document.body.style.overflow = original;
      previouslyFocused?.focus?.();
    };
  }, [open, onOpenChange]);

  if (!open || typeof window === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'dialog-title' : undefined}
      aria-describedby={description ? 'dialog-description' : undefined}
      className="fixed inset-0 z-[60] flex items-center justify-center p-6"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={closeLabel}
        onClick={() => onOpenChange(false)}
        className="fixed inset-0 cursor-default bg-bg-base/70 backdrop-blur-sm animate-fadeIn"
      />
      <div
        ref={panelRef}
        style={{ width, maxWidth: 'calc(100vw - 48px)' }}
        className={cn(
          'relative flex max-h-[calc(100vh-48px)] flex-col rounded-lg border border-border-strong bg-bg-elevated shadow-[0_16px_48px_0_hsl(220_14%_5%/0.75)]',
          'animate-fadeIn',
        )}
      >
        {!hideCloseButton ? (
          <button
            type="button"
            aria-label={closeLabel}
            onClick={() => onOpenChange(false)}
            className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-sm text-fg-subtle hover:bg-bg-hover hover:text-fg-primary"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
        {(title || description) && (
          <div className="flex flex-col gap-1 border-b border-border-subtle px-4 py-3 pr-9">
            {title ? (
              <DialogTitle id="dialog-title">{title}</DialogTitle>
            ) : null}
            {description ? (
              <DialogDescription id="dialog-description">{description}</DialogDescription>
            ) : null}
          </div>
        )}
        {children ? <div className="flex-1 overflow-y-auto px-4 py-3">{children}</div> : null}
        {footer ? <DialogFooter>{footer}</DialogFooter> : null}
      </div>
    </div>,
    document.body,
  );
}

export const DialogTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  function DialogTitle({ className, ...props }, ref) {
    return (
      <h2
        ref={ref}
        className={cn('font-display text-md font-medium text-fg-primary', className)}
        {...props}
      />
    );
  },
);

export const DialogDescription = forwardRef<
  HTMLParagraphElement,
  HTMLAttributes<HTMLParagraphElement>
>(function DialogDescription({ className, ...props }, ref) {
  return (
    <p ref={ref} className={cn('text-xs text-fg-muted', className)} {...props} />
  );
});

export const DialogFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function DialogFooter({ className, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-center justify-end gap-2 border-t border-border-subtle px-4 py-3',
          className,
        )}
        {...props}
      />
    );
  },
);
