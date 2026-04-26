'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { IconButton } from './IconButton';
import { Select } from './Select';

export interface TablePaginationProps extends HTMLAttributes<HTMLDivElement> {
  page: number;
  pageSize: number;
  total: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  /** Override locale-aware formatter. Receives from/to/total. Default: "{from}–{to} of {total}". */
  formatRange?: (from: number, to: number, total: number) => string;
  /** Label for the "rows per page" select. */
  rowsPerPageLabel?: string;
}

/**
 * Page size select + prev/next buttons + "1-20 of 134" label.
 */
export function TablePagination({
  page,
  pageSize,
  total,
  pageSizeOptions = [10, 20, 50, 100],
  onPageChange,
  onPageSizeChange,
  formatRange,
  rowsPerPageLabel = 'Rows',
  className,
  ...props
}: TablePaginationProps) {
  const from = total === 0 ? 0 : page * pageSize + 1;
  const to = Math.min((page + 1) * pageSize, total);
  const lastPage = total === 0 ? 0 : Math.ceil(total / pageSize) - 1;
  const label = formatRange
    ? formatRange(from, to, total)
    : `${from}\u2013${to} of ${total}`;

  return (
    <div
      className={cn(
        'flex h-10 items-center justify-between gap-4 border-t border-border px-3 text-xs text-fg-muted',
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-2">
        <span className="text-2xs uppercase tracking-wider">{rowsPerPageLabel}</span>
        <Select
          selectSize="sm"
          value={pageSize}
          onChange={(e) => onPageSizeChange?.(Number(e.target.value))}
          className="w-[64px]"
          mono
        >
          {pageSizeOptions.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex items-center gap-3">
        <span className="font-mono tabular-nums text-fg-primary">{label}</span>
        <div className="flex items-center gap-1">
          <IconButton
            aria-label="Previous page"
            size="sm"
            icon={<ChevronLeft className="h-3.5 w-3.5" />}
            disabled={page <= 0}
            onClick={() => onPageChange(page - 1)}
          />
          <IconButton
            aria-label="Next page"
            size="sm"
            icon={<ChevronRight className="h-3.5 w-3.5" />}
            disabled={page >= lastPage}
            onClick={() => onPageChange(page + 1)}
          />
        </div>
      </div>
    </div>
  );
}
