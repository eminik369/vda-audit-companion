'use client';

import { Search } from 'lucide-react';
import { type ChangeEvent, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Input } from './Input';

export interface TableToolbarProps extends HTMLAttributes<HTMLDivElement> {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filterSlot?: ReactNode;
  actionsSlot?: ReactNode;
}

/**
 * Table toolbar — search, filter slot, actions slot. Hairline bottom border,
 * fixed h-12.
 */
export function TableToolbar({
  className,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search',
  filterSlot,
  actionsSlot,
  children,
  ...props
}: TableToolbarProps) {
  return (
    <div
      className={cn(
        'flex h-12 items-center gap-3 border-b border-border px-3',
        className,
      )}
      {...props}
    >
      {onSearchChange ? (
        <div className="w-60">
          <Input
            inputSize="sm"
            placeholder={searchPlaceholder}
            value={searchValue ?? ''}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              onSearchChange(e.target.value)
            }
            leftAddon={<Search />}
          />
        </div>
      ) : null}
      {filterSlot ? (
        <div className="flex items-center gap-2">{filterSlot}</div>
      ) : null}
      {children}
      <div className="ml-auto flex items-center gap-2">{actionsSlot}</div>
    </div>
  );
}
