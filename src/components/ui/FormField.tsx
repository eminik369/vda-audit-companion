import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Label } from './Label';

export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  /** Rendered at the top of the stack. Accepts a ReactNode for custom labels. */
  label?: ReactNode;
  /** Id of the control; used to associate the label via `htmlFor`. */
  htmlFor?: string;
  /** Render the label as uppercase tracked (delegates to <Label caps />). */
  labelCaps?: boolean;
  /** Flags the field as required. */
  required?: boolean;
  /** Muted helper text shown below the control. */
  helperText?: ReactNode;
  /** Danger-colored error message; also sets aria-invalid via data attribute. */
  errorText?: ReactNode;
  /** Optional slot rendered aligned to the right of the label. */
  labelRight?: ReactNode;
}

/**
 * Vertical stack: label / control / helper|error text. Consumers place
 * the control as the FormField's child.
 */
export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(
  function FormField(
    {
      className,
      label,
      htmlFor,
      labelCaps = false,
      required = false,
      helperText,
      errorText,
      labelRight,
      children,
      ...props
    },
    ref,
  ) {
    const hasError = Boolean(errorText);
    return (
      <div
        ref={ref}
        data-invalid={hasError || undefined}
        className={cn('flex flex-col gap-1.5', className)}
        {...props}
      >
        {label ? (
          <div className="flex items-baseline justify-between gap-2">
            <Label htmlFor={htmlFor} caps={labelCaps} required={required}>
              {label}
            </Label>
            {labelRight ? <span className="text-2xs text-fg-subtle">{labelRight}</span> : null}
          </div>
        ) : null}
        {children}
        {hasError ? (
          <p className="text-xs text-[hsl(0_75%_62%)]" role="alert">
            {errorText}
          </p>
        ) : helperText ? (
          <p className="text-xs text-fg-subtle">{helperText}</p>
        ) : null}
      </div>
    );
  },
);
