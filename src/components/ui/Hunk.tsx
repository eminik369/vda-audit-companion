'use client';

import { ChevronRight } from 'lucide-react';
import {
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/cn';
import { ClauseChip } from './ClauseChip';
import { SeverityChip, type DefectSeverity } from './SeverityChip';

export type HunkTone = 'neutral' | 'accent' | 'success' | 'defect-a' | 'defect-b' | 'defect-c';

export interface HunkProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  clauseRef?: string;
  severity?: DefectSeverity;
  tone?: HunkTone;
  /** Default-expanded state. */
  defaultOpen?: boolean;
  /** Controlled open state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Main body content (text, chips, suggestions). */
  children?: ReactNode;
  /** Optional right-side sample / evidence slot (e.g. image, snippet). */
  sample?: ReactNode;
  /** Header extra content (e.g. source path). */
  headerMeta?: ReactNode;
}

const toneStripe: Record<HunkTone, string> = {
  neutral: 'bg-fg-subtle',
  accent: 'bg-accent',
  success: 'bg-status-success',
  'defect-a': 'bg-defect-a',
  'defect-b': 'bg-defect-b',
  'defect-c': 'bg-defect-c',
};

/**
 * Code-review-style expandable block. Left color stripe + header row
 * (clause chip, title, severity chip, chevron). Expand/collapse reveals
 * the `children` body and optional `sample` slot side-by-side.
 */
export function Hunk({
  className,
  title,
  clauseRef,
  severity,
  tone = 'neutral',
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  children,
  sample,
  headerMeta,
  ...props
}: HunkProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const open = controlledOpen ?? uncontrolled;
  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setUncontrolled(next);
    onOpenChange?.(next);
  };
  const effectiveTone: HunkTone = severity
    ? (`defect-${severity.toLowerCase()}` as HunkTone)
    : tone;
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-sm border border-border bg-bg-elevated',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn('absolute inset-y-0 left-0 w-[3px]', toneStripe[effectiveTone])}
      />
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-2 pl-3 pr-3 py-2 text-left hover:bg-bg-hover"
      >
        <ChevronRight
          aria-hidden="true"
          className={cn(
            'h-3.5 w-3.5 shrink-0 text-fg-subtle transition-transform duration-cmd ease-cmd',
            open && 'rotate-90',
          )}
        />
        {clauseRef ? <ClauseChip refText={clauseRef} /> : null}
        <span className="min-w-0 flex-1 truncate text-sm text-fg-primary">{title}</span>
        {headerMeta ? (
          <span className="shrink-0 text-2xs text-fg-subtle">{headerMeta}</span>
        ) : null}
        {severity ? <SeverityChip severity={severity} /> : null}
      </button>
      <div
        aria-hidden={!open}
        className={cn(
          'grid transition-[grid-template-rows] duration-200 ease-cmd',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={cn(
              'border-t border-border-subtle px-3 py-3 text-sm text-fg-primary',
              sample && 'grid grid-cols-1 gap-3 md:grid-cols-2',
            )}
          >
            <div>{children}</div>
            {sample ? (
              <div className="rounded-sm border border-border-subtle bg-bg-sunken p-2">
                {sample}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
