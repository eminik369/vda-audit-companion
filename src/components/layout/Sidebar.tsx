'use client';

import { useTranslations } from 'next-intl';
import {
  Activity,
  Archive,
  AlertTriangle,
  BookOpen,
  ClipboardList,
  Factory,
  FileText,
  LayoutDashboard,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  ScanSearch,
  Settings2,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { NavGroup } from '@/components/ui/NavGroup';
import { NavItem } from '@/components/ui/NavItem';
import { Kbd } from '@/components/ui/Kbd';
import type { CurrentUser } from '@/lib/auth';
import { cn } from '@/lib/cn';
import { useShell } from './ShellProvider';
import { Logo } from './Logo';
import { UserMenu } from './UserMenu';

export interface SidebarProps {
  user: Pick<CurrentUser, 'name' | 'email' | 'role' | 'plantCode' | 'department'>;
  openFindingsCount: number;
}

/**
 * Left-rail app navigation. Expanded width: 248px. Rail width: 56px.
 * Collapse state is driven by the ShellProvider (persisted in a cookie).
 * All link hrefs are locale-prefixed via `@/i18n/routing`.
 */
export function Sidebar({ user, openFindingsCount }: SidebarProps) {
  const t = useTranslations('nav');
  const { collapsed, toggleCollapsed, openCommandPalette } = useShell();

  return (
    <aside
      aria-label={t('skipToContent')}
      className={cn(
        'sticky top-0 flex h-screen shrink-0 flex-col overflow-hidden',
        'border-r border-border bg-bg-surface',
        collapsed ? 'w-sidebar-rail' : 'w-sidebar',
        'transition-[width] duration-cmd ease-cmd',
      )}
    >
      {/* Brand / logo row — aligned with header height */}
      <div
        className={cn(
          'flex h-header items-center gap-2 border-b border-border-subtle px-3',
          collapsed && 'justify-center px-0',
        )}
      >
        <Logo collapsed={collapsed} />
      </div>

      {/* Nav list */}
      <nav
        aria-label="Primary"
        className="flex-1 overflow-y-auto overflow-x-hidden py-1"
      >
        <NavGroup label={t('group.operations')} collapsed={collapsed}>
          <NavItem
            href="/dashboard"
            label={t('dashboard')}
            icon={<LayoutDashboard className="h-4 w-4" />}
            collapsed={collapsed}
          />
          <NavItem
            href="/audits"
            label={t('audits')}
            icon={<ClipboardList className="h-4 w-4" />}
            collapsed={collapsed}
          />
          <NavItem
            href="/findings"
            label={t('findings')}
            icon={<AlertTriangle className="h-4 w-4" />}
            count={openFindingsCount}
            collapsed={collapsed}
          />
          <NavItem
            href="/nc-capa"
            label={t('ncCapa')}
            icon={<Wrench className="h-4 w-4" />}
            collapsed={collapsed}
          />
        </NavGroup>

        <NavGroup label={t('group.evidence')} collapsed={collapsed}>
          <NavItem
            href="/documents"
            label={t('documents')}
            icon={<FileText className="h-4 w-4" />}
            collapsed={collapsed}
          />
          <NavItem
            href="/vision"
            label={t('vision')}
            icon={<ScanSearch className="h-4 w-4" />}
            collapsed={collapsed}
          />
          <NavItem
            href="/anomaly"
            label={t('anomaly')}
            icon={<Activity className="h-4 w-4" />}
            collapsed={collapsed}
          />
          <NavItem
            href="/traceability"
            label={t('traceability')}
            icon={<Network className="h-4 w-4" />}
            collapsed={collapsed}
          />
          <NavItem
            href="/rca"
            label={t('rca')}
            icon={<Sparkles className="h-4 w-4" />}
            collapsed={collapsed}
          />
        </NavGroup>

        <NavGroup label={t('group.governance')} collapsed={collapsed}>
          <NavItem
            href="/csr"
            label={t('csr')}
            icon={<BookOpen className="h-4 w-4" />}
            collapsed={collapsed}
          />
          <NavItem
            href="/suppliers"
            label={t('suppliers')}
            icon={<Factory className="h-4 w-4" />}
            collapsed={collapsed}
          />
          <NavItem
            href="/reports"
            label={t('reports')}
            icon={<Archive className="h-4 w-4" />}
            collapsed={collapsed}
          />
        </NavGroup>

        <NavGroup label={t('group.admin')} collapsed={collapsed}>
          <NavItem
            href="/settings"
            label={t('settings')}
            icon={<Settings2 className="h-4 w-4" />}
            collapsed={collapsed}
          />
        </NavGroup>
      </nav>

      {/* Pinned bottom: command palette hint + user card + collapse toggle */}
      <div className="flex flex-col gap-1 border-t border-border-subtle bg-bg-sunken/40 p-2">
        {!collapsed ? (
          <button
            type="button"
            onClick={openCommandPalette}
            className={cn(
              'flex h-8 items-center gap-2 rounded-sm px-2 text-xs',
              'text-fg-muted transition-colors duration-cmd ease-cmd hover:bg-bg-hover hover:text-fg-primary',
            )}
          >
            <span className="truncate">{t('commandPalette')}</span>
            <span className="ml-auto inline-flex items-center gap-1">
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label={t('commandPalette')}
            className={cn(
              'mx-auto flex h-8 w-8 items-center justify-center rounded-sm border border-border bg-bg-elevated',
              'font-mono text-2xs text-fg-muted transition-colors duration-cmd ease-cmd',
              'hover:border-border-strong hover:text-fg-primary',
            )}
          >
            ⌘K
          </button>
        )}

        <UserMenu user={user} variant="bar" className={cn(collapsed && 'hidden')} />

        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? t('expandSidebar') : t('collapseSidebar')}
          className={cn(
            'flex h-7 items-center gap-2 rounded-sm px-2 text-2xs uppercase tracking-wider text-fg-subtle',
            'transition-colors duration-cmd ease-cmd hover:bg-bg-hover hover:text-fg-primary',
            collapsed && 'justify-center px-0',
          )}
        >
          {collapsed ? (
            <PanelLeftOpen aria-hidden className="h-3.5 w-3.5" />
          ) : (
            <PanelLeftClose aria-hidden className="h-3.5 w-3.5" />
          )}
          {!collapsed && <span>{t('collapseSidebar')}</span>}
        </button>
      </div>
    </aside>
  );
}
