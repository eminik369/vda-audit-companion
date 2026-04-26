'use client';

import { Check, Sparkles, X } from 'lucide-react';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Button } from './Button';
import { ClauseChip } from './ClauseChip';

export type AiSuggestionStatus = 'pending' | 'accepted' | 'rejected';

export interface AiSuggestionEvidence {
  id: string;
  label: string;
  clauseRef?: string;
}

export interface AiSuggestionCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  /** Main explanation text shown under the title. */
  explanation: ReactNode;
  /** Small array of evidence chips (clauseRef or freeform label). */
  evidence?: AiSuggestionEvidence[];
  status?: AiSuggestionStatus;
  onAccept?: () => void;
  onReject?: () => void;
  /** Override for the top-label ("Suggerimento AI" vs "AI Suggestion"). */
  label?: string;
  acceptLabel?: string;
  rejectLabel?: string;
  /** Optional confidence 0..1 displayed as "CONF 0.87". */
  confidence?: number;
}

/**
 * Card presenting an AI suggestion with a top sparkles label, explanation,
 * evidence chips row, and accept/reject controls.
 */
export const AiSuggestionCard = forwardRef<HTMLDivElement, AiSuggestionCardProps>(
  function AiSuggestionCard(
    {
      className,
      title,
      explanation,
      evidence,
      status = 'pending',
      onAccept,
      onReject,
      label = 'AI Suggestion',
      acceptLabel = 'Accept',
      rejectLabel = 'Reject',
      confidence,
      ...props
    },
    ref,
  ) {
    const statusMeta: Record<
      AiSuggestionStatus,
      { text: string; className: string }
    > = {
      pending: { text: 'PENDING', className: 'text-fg-muted' },
      accepted: {
        text: 'ACCEPTED',
        className: 'text-[hsl(145_55%_62%)]',
      },
      rejected: { text: 'REJECTED', className: 'text-[hsl(0_75%_68%)]' },
    };
    return (
      <div
        ref={ref}
        className={cn(
          'relative rounded-lg border border-border bg-bg-elevated p-4',
          'transition-colors duration-cmd ease-cmd hover:border-border-strong',
          className,
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-4 left-0 w-[2px] rounded-sm bg-accent"
        />
        <div className="flex items-start justify-between gap-3 pl-2">
          <div className="flex items-center gap-1.5 text-xs text-accent">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="label-caps">{label}</span>
          </div>
          <span
            className={cn(
              'label-caps text-2xs tabular-nums',
              statusMeta[status].className,
            )}
          >
            {statusMeta[status].text}
            {typeof confidence === 'number'
              ? `\u2002CONF ${confidence.toFixed(2)}`
              : null}
          </span>
        </div>
        <div className="mt-2 pl-2">
          <div className="text-sm font-medium text-fg-primary">{title}</div>
          <p className="mt-1 text-xs text-fg-muted">{explanation}</p>
          {evidence && evidence.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {evidence.map((e) =>
                e.clauseRef ? (
                  <ClauseChip key={e.id} refText={e.clauseRef} />
                ) : (
                  <span
                    key={e.id}
                    className="inline-flex h-5 items-center rounded-sm border border-border bg-bg-sunken px-1.5 text-xs text-fg-muted"
                  >
                    {e.label}
                  </span>
                ),
              )}
            </div>
          ) : null}
        </div>
        {status === 'pending' && (onAccept || onReject) ? (
          <div className="mt-3 flex items-center justify-end gap-2 pl-2">
            {onReject ? (
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<X className="h-3.5 w-3.5" />}
                onClick={onReject}
              >
                {rejectLabel}
              </Button>
            ) : null}
            {onAccept ? (
              <Button
                size="sm"
                variant="primary"
                leftIcon={<Check className="h-3.5 w-3.5" />}
                onClick={onAccept}
              >
                {acceptLabel}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  },
);
