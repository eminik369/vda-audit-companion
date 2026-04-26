import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface NavGroupProps {
  label: string;
  collapsed?: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Sidebar grouping — renders an UPPERCASE stencil label followed by its
 * NavItem children. Hides the label in rail mode.
 */
export function NavGroup({ label, collapsed = false, children, className }: NavGroupProps) {
  return (
    <div className={cn('flex flex-col gap-0.5 px-2 py-2', className)}>
      {!collapsed && (
        <div
          className={cn(
            'flex items-center gap-2 px-3 pb-1 pt-2',
            'label-caps-2xs text-fg-subtle',
          )}
        >
          <span className="truncate">{label}</span>
          <span aria-hidden className="h-px flex-1 bg-border-subtle" />
        </div>
      )}
      <div className={cn('flex flex-col gap-0.5', collapsed && 'px-1')}>{children}</div>
    </div>
  );
}
