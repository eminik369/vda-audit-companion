import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type DefectSeverity = 'A' | 'B' | 'C';

export interface SeverityChipProps extends HTMLAttributes<HTMLSpanElement> {
  severity: DefectSeverity;
  /** Short label after the letter (e.g. "Critical"). */
  showLabel?: boolean;
  label?: string;
  /** Render a left-bracket marker — used in lists to indicate selection. */
  selected?: boolean;
}

const severityMeta: Record<
  DefectSeverity,
  { bar: string; text: string; bg: string; label: string }
> = {
  A: {
    bar: 'bg-defect-a',
    text: 'text-defect-a',
    bg: 'bg-[hsl(355_78%_48%/0.1)]',
    label: 'Critical',
  },
  B: {
    bar: 'bg-defect-b',
    text: 'text-defect-b',
    bg: 'bg-[hsl(28_90%_52%/0.1)]',
    label: 'Major',
  },
  C: {
    bar: 'bg-defect-c',
    text: 'text-defect-c',
    bg: 'bg-[hsl(48_95%_55%/0.1)]',
    label: 'Minor',
  },
};

/**
 * Defect-class severity indicator. Never rendered as a pill — uses a 2px
 * vertical color bar + 6px gap + bold letter in the severity color.
 */
export const SeverityChip = forwardRef<HTMLSpanElement, SeverityChipProps>(
  function SeverityChip(
    { className, severity, showLabel = false, label, selected = false, ...props },
    ref,
  ) {
    const meta = severityMeta[severity];
    const copy = label ?? meta.label;
    return (
      <span
        ref={ref}
        data-severity={severity}
        aria-label={`Severity ${severity}`}
        className={cn(
          'inline-flex h-5 items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider',
          meta.text,
          className,
        )}
        {...props}
      >
        {selected ? (
          <span aria-hidden="true" className={cn('font-mono text-sm', meta.text)}>
            {'\u27E8'}
          </span>
        ) : null}
        <span
          aria-hidden="true"
          className={cn('inline-block h-4 w-[2px]', meta.bar)}
        />
        <span>{severity}</span>
        {showLabel ? (
          <span className="text-2xs font-medium tracking-wide text-fg-muted">{copy}</span>
        ) : null}
      </span>
    );
  },
);
