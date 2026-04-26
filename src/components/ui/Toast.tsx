'use client';

import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type ToastVariant = 'success' | 'warning' | 'danger' | 'info';

export interface ToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: ToastVariant;
  title: ReactNode;
  description?: ReactNode;
  onDismiss?: () => void;
  /** Fires when the toast hover begins / ends (used to pause auto-dismiss). */
  onHoverChange?: (hovered: boolean) => void;
  /** Hide the close icon. */
  hideClose?: boolean;
}

const variantMeta: Record<
  ToastVariant,
  { icon: ReactNode; bar: string; iconClass: string }
> = {
  success: {
    icon: <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />,
    bar: 'bg-status-success',
    iconClass: 'text-[hsl(145_55%_62%)]',
  },
  warning: {
    icon: <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />,
    bar: 'bg-status-warning',
    iconClass: 'text-[hsl(38_92%_62%)]',
  },
  danger: {
    icon: <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />,
    bar: 'bg-status-danger',
    iconClass: 'text-[hsl(0_75%_68%)]',
  },
  info: {
    icon: <Info className="h-3.5 w-3.5" aria-hidden="true" />,
    bar: 'bg-status-info',
    iconClass: 'text-[hsl(200_80%_68%)]',
  },
};

/**
 * Single toast surface. Normally used via the `useToast` hook and provider;
 * exposed here so it can also be rendered inline for layout previews.
 */
export const Toast = forwardRef<HTMLDivElement, ToastProps>(function Toast(
  {
    className,
    variant = 'info',
    title,
    description,
    onDismiss,
    onHoverChange,
    hideClose = false,
    ...props
  },
  ref,
) {
  const meta = variantMeta[variant];
  return (
    <div
      ref={ref}
      role="status"
      aria-live="polite"
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
      className={cn(
        'relative flex w-[360px] max-w-[calc(100vw-24px)] items-start gap-2 rounded-sm border border-border-strong bg-bg-elevated p-3 pl-4',
        'shadow-[0_10px_30px_0_hsl(220_14%_5%/0.75)] animate-slideInRight',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn('absolute inset-y-2 left-0 w-[2px] rounded-sm', meta.bar)}
      />
      <span className={cn('mt-0.5 shrink-0', meta.iconClass)}>{meta.icon}</span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-fg-primary">{title}</div>
        {description ? (
          <div className="mt-0.5 text-xs text-fg-muted">{description}</div>
        ) : null}
      </div>
      {!hideClose && onDismiss ? (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onDismiss}
          className="ml-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm text-fg-subtle hover:bg-bg-hover hover:text-fg-primary"
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
});
