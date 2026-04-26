'use client';

import {
  useCallback,
  useEffect,
  useRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/cn';
import { Checkbox } from './Checkbox';
import {
  EmptyCell,
  RowActionButton,
  ShimmerCell,
  SortArrow,
} from './DataTable.parts';

export interface SortState<K extends string = string> {
  id: K;
  direction: 'asc' | 'desc';
}

export interface Column<T> {
  id: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  sortable?: boolean;
  align?: 'left' | 'right' | 'center';
  width?: string;
  /** Use monospace font in this column's body cells. */
  mono?: boolean;
}

export interface DataTableProps<T> extends HTMLAttributes<HTMLDivElement> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string;
  /** Optional selection state (ids). */
  selected?: Set<string>;
  onSelectedChange?: (next: Set<string>) => void;
  showAllCheckboxes?: boolean;
  /** Fires per-row click. */
  onRowClick?: (row: T) => void;
  /** Optional row actions renderer. When supplied, each row shows a kebab button. */
  onRowAction?: (row: T) => void;
  sort?: SortState | null;
  onSortChange?: (next: SortState | null) => void;
  loading?: boolean;
  /** Custom node rendered when `data.length === 0`. */
  empty?: ReactNode;
  /** Show the selection micro-column. Defaults to true when onSelectedChange is given. */
  selectable?: boolean;
}

const alignClass = (a?: 'left' | 'right' | 'center') =>
  a === 'right' ? 'text-right' : a === 'center' ? 'text-center' : 'text-left';

/**
 * Generic typed data table. Sticky header, hairline dividers, no zebra,
 * keyboard arrow-key navigation, optional row selection, single-column sort.
 */
export function DataTable<T>({
  columns,
  data,
  rowKey,
  selected,
  onSelectedChange,
  showAllCheckboxes = false,
  onRowClick,
  onRowAction,
  sort,
  onSortChange,
  loading = false,
  empty,
  selectable,
  className,
  ...props
}: DataTableProps<T>) {
  const selectableOn = selectable ?? Boolean(onSelectedChange);
  const rowRefs = useRef<HTMLTableRowElement[]>([]);

  const handleKey = useCallback(
    (e: KeyboardEvent<HTMLTableRowElement>, idx: number) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        rowRefs.current[Math.min(idx + 1, rowRefs.current.length - 1)]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        rowRefs.current[Math.max(idx - 1, 0)]?.focus();
      } else if ((e.key === 'Enter' || e.key === ' ') && onRowClick) {
        e.preventDefault();
        onRowClick(data[idx]);
      }
    },
    [data, onRowClick],
  );

  useEffect(() => {
    rowRefs.current = rowRefs.current.slice(0, data.length);
  }, [data.length]);

  const toggleAll = () => {
    if (!selected || !onSelectedChange) return;
    if (selected.size === data.length) onSelectedChange(new Set());
    else onSelectedChange(new Set(data.map(rowKey)));
  };

  const toggleOne = (id: string) => {
    if (!selected || !onSelectedChange) return;
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectedChange(next);
  };

  const handleSort = (col: Column<T>) => {
    if (!col.sortable || !onSortChange) return;
    if (!sort || sort.id !== col.id) {
      onSortChange({ id: col.id, direction: 'asc' });
    } else if (sort.direction === 'asc') {
      onSortChange({ id: col.id, direction: 'desc' });
    } else {
      onSortChange(null);
    }
  };

  const colSpan = columns.length + (selectableOn ? 1 : 0) + (onRowAction ? 1 : 0);

  return (
    <div className={cn('relative w-full overflow-x-auto', className)} {...props}>
      <table className="w-full border-separate border-spacing-0 text-sm">
        <thead>
          <tr className="sticky top-0 z-10 h-9 bg-bg-surface">
            {selectableOn ? (
              <th
                scope="col"
                className="w-6 border-b border-border px-2 text-left align-middle"
              >
                <Checkbox
                  checked={Boolean(selected && data.length > 0 && selected.size === data.length)}
                  indeterminate={Boolean(
                    selected && selected.size > 0 && selected.size < data.length,
                  )}
                  onChange={toggleAll}
                  aria-label="Select all rows"
                />
              </th>
            ) : null}
            {columns.map((col) => {
              const dir = sort?.id === col.id ? sort.direction : null;
              return (
                <th
                  key={col.id}
                  scope="col"
                  style={col.width ? { width: col.width } : undefined}
                  className={cn(
                    'label-caps border-b border-border px-3 text-fg-muted',
                    alignClass(col.align),
                  )}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col)}
                      className="inline-flex items-center gap-1 hover:text-fg-primary"
                    >
                      {col.header}
                      <SortArrow direction={dir} />
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
            {onRowAction ? (
              <th scope="col" className="w-8 border-b border-border px-2" aria-label="Actions" />
            ) : null}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <ShimmerCell key={`sk-${i}`} colSpan={colSpan} />
              ))
            : data.length === 0
              ? <EmptyCell colSpan={colSpan} empty={empty} />
              : data.map((row, rowIdx) => {
                  const id = rowKey(row);
                  const isSelected = selected?.has(id) ?? false;
                  return (
                    <tr
                      key={id}
                      ref={(el) => {
                        if (el) rowRefs.current[rowIdx] = el;
                      }}
                      tabIndex={0}
                      onKeyDown={(e) => handleKey(e, rowIdx)}
                      onClick={() => onRowClick?.(row)}
                      data-selected={isSelected || undefined}
                      className={cn(
                        'group h-11 cursor-default outline-none transition-colors duration-cmd ease-cmd',
                        'hover:bg-bg-hover focus:bg-bg-hover',
                        isSelected && 'bg-accent/10 shadow-[inset_2px_0_0_hsl(24_95%_55%)]',
                        onRowClick && 'cursor-pointer',
                      )}
                    >
                      {selectableOn ? (
                        <td className="border-b border-border-subtle px-2 align-middle">
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className={cn(
                              'transition-opacity duration-cmd ease-cmd',
                              isSelected || showAllCheckboxes
                                ? 'opacity-100'
                                : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100',
                            )}
                          >
                            <Checkbox
                              checked={isSelected}
                              onChange={() => toggleOne(id)}
                              aria-label={`Select row ${id}`}
                            />
                          </div>
                        </td>
                      ) : null}
                      {columns.map((col, cIdx) => {
                        const monoClass =
                          col.mono || (cIdx === 0 && columns[0]?.mono)
                            ? 'font-mono tabular-nums'
                            : '';
                        return (
                          <td
                            key={col.id}
                            style={col.width ? { width: col.width } : undefined}
                            className={cn(
                              'border-b border-border-subtle px-3 text-fg-primary',
                              alignClass(col.align),
                              monoClass,
                            )}
                          >
                            {col.cell(row)}
                          </td>
                        );
                      })}
                      {onRowAction ? (
                        <td className="border-b border-border-subtle px-1 text-right align-middle">
                          <RowActionButton onClick={() => onRowAction(row)} />
                        </td>
                      ) : null}
                    </tr>
                  );
                })}
        </tbody>
      </table>
    </div>
  );
}
