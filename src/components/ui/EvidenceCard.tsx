import Image from 'next/image';
import { FileText, Image as ImageIcon, FileCode, Camera, PenLine, Gauge } from 'lucide-react';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { ClauseChip } from './ClauseChip';

export type EvidenceKind = 'IMAGE' | 'PDF' | 'LOG' | 'MEASUREMENT' | 'SIGNATURE' | 'SCREENSHOT';

export interface EvidenceCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  kind: EvidenceKind;
  title: ReactNode;
  clauseRef?: string;
  /** ISO-8601 timestamp or preformatted string (rendered in mono). */
  timestamp?: string;
  /** 8..16 char hash — will be truncated to first 8 chars. */
  hash?: string;
  /** URL of a thumbnail image (optional). */
  thumbnailUrl?: string;
  /** Thumbnail alt label (i18n). */
  thumbnailAlt?: string;
  /** Right-aligned slot for actions (menu, open, …). */
  actionSlot?: ReactNode;
}

const iconFor: Record<EvidenceKind, ReactNode> = {
  IMAGE: <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />,
  PDF: <FileText className="h-3.5 w-3.5" aria-hidden="true" />,
  LOG: <FileCode className="h-3.5 w-3.5" aria-hidden="true" />,
  MEASUREMENT: <Gauge className="h-3.5 w-3.5" aria-hidden="true" />,
  SIGNATURE: <PenLine className="h-3.5 w-3.5" aria-hidden="true" />,
  SCREENSHOT: <Camera className="h-3.5 w-3.5" aria-hidden="true" />,
};

/**
 * Mini card summarizing an evidence item attached to a finding, run, or
 * inspection. Shows a kind icon, title, optional clause chip, timestamp,
 * hash suffix, and optional thumbnail.
 */
export const EvidenceCard = forwardRef<HTMLDivElement, EvidenceCardProps>(
  function EvidenceCard(
    {
      className,
      kind,
      title,
      clauseRef,
      timestamp,
      hash,
      thumbnailUrl,
      thumbnailAlt,
      actionSlot,
      ...props
    },
    ref,
  ) {
    const truncatedHash =
      hash && hash.length > 8 ? `${hash.slice(0, 8)}\u2026` : hash;
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-start gap-3 rounded-sm border border-border bg-bg-elevated p-3',
          'transition-colors duration-cmd ease-cmd hover:border-border-strong',
          className,
        )}
        {...props}
      >
        {thumbnailUrl ? (
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-sm border border-border-subtle bg-bg-sunken">
            <Image
              src={thumbnailUrl}
              alt={thumbnailAlt ?? ''}
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-border-subtle bg-bg-sunken text-fg-subtle">
            {iconFor[kind]}
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-1.5 text-fg-subtle">
            <span className="inline-flex h-3.5 w-3.5 items-center justify-center">
              {iconFor[kind]}
            </span>
            <span className="label-caps text-fg-muted">{kind}</span>
          </div>
          <div className="truncate text-sm font-medium text-fg-primary">{title}</div>
          <div className="flex flex-wrap items-center gap-1.5 text-2xs">
            {clauseRef ? <ClauseChip refText={clauseRef} /> : null}
            {timestamp ? (
              <span className="font-mono tabular-nums text-fg-subtle">{timestamp}</span>
            ) : null}
            {truncatedHash ? (
              <span className="font-mono tabular-nums text-fg-faint">
                #{truncatedHash}
              </span>
            ) : null}
          </div>
        </div>
        {actionSlot ? <div className="shrink-0">{actionSlot}</div> : null}
      </div>
    );
  },
);
