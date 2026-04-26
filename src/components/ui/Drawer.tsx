'use client';

import { X } from 'lucide-react';
import {
  useEffect,
  useRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';

export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Width of the drawer panel. Default 480. */
  width?: number | string;
  /** Optional footer slot. */
  footer?: ReactNode;
  /** Aria close label. */
  closeLabel?: string;
  /** Hide backdrop. Default false. */
  hideBackdrop?: boolean;
}

/**
 * Right-side sliding drawer. ESC + backdrop click dismiss.
 */
export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  children,
  width = 480,
  footer,
  closeLabel = 'Close',
  hideBackdrop = false,
}: DrawerProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKey);
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => {
      const el = panelRef.current?.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      el?.focus();
    }, 0);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
      previouslyFocused?.focus?.();
    };
  }, [open, onOpenChange]);

  if (!open || typeof window === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[55] flex justify-end"
    >
      {!hideBackdrop ? (
        <button
          type="button"
          tabIndex={-1}
          aria-label={closeLabel}
          onClick={() => onOpenChange(false)}
          className="fixed inset-0 cursor-default bg-bg-base/60 animate-fadeIn"
        />
      ) : null}
      <div
        ref={panelRef}
        style={{ width, maxWidth: 'calc(100vw - 48px)' }}
        className={cn(
          'relative flex h-full flex-col border-l border-border-strong bg-bg-elevated shadow-[0_0_32px_0_hsl(220_14%_5%/0.7)]',
          'animate-drawer-in',
        )}
      >
        <DrawerHeader
          title={title}
          description={description}
          onClose={() => onOpenChange(false)}
          closeLabel={closeLabel}
        />
        <div className="flex-1 overflow-y-auto px-4 py-3">{children}</div>
        {footer ? <DrawerFooter>{footer}</DrawerFooter> : null}
      </div>
    </div>,
    document.body,
  );
}

function DrawerHeader({
  title,
  description,
  onClose,
  closeLabel,
}: {
  title?: ReactNode;
  description?: ReactNode;
  onClose: () => void;
  closeLabel: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border-subtle px-4 py-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        {title ? (
          <h2 className="truncate font-display text-md font-medium text-fg-primary">
            {title}
          </h2>
        ) : null}
        {description ? (
          <p className="text-xs text-fg-muted">{description}</p>
        ) : null}
      </div>
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm text-fg-subtle hover:bg-bg-hover hover:text-fg-primary"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

function DrawerFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-2 border-t border-border-subtle px-4 py-3',
        className,
      )}
      {...props}
    />
  );
}
