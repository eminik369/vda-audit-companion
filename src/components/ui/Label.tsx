import { forwardRef, type LabelHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /** Render the label in tracked uppercase (.label-caps utility) — use in
   *  drawers, toolbar headings, and compact form field headers. */
  caps?: boolean;
  /** Flag the control as required — renders an accent marker after the label. */
  required?: boolean;
}

/**
 * Form label. Plain by default, or uppercase/tracked via `caps`.
 */
export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label(
  { className, caps = false, required = false, children, ...props },
  ref,
) {
  return (
    <label
      ref={ref}
      className={cn(
        'inline-flex items-center gap-1 text-fg-primary',
        caps ? 'label-caps text-fg-muted' : 'text-sm font-medium',
        className,
      )}
      {...props}
    >
      {children}
      {required ? (
        <span aria-hidden="true" className="text-accent">
          *
        </span>
      ) : null}
    </label>
  );
});
