import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { getCurrentUser } from '@/lib/auth';
import {
  getOpenFindingsCount,
  getRecentEntities,
  getUnreadInsightsCount,
} from '@/server/queries/dashboard';
import { cn } from '@/lib/cn';
import { ShellProvider, SHELL_COOKIE_NAME } from './ShellProvider';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { LiveStatusBar } from './LiveStatusBar';
import { CommandPalette } from './CommandPalette';

export interface AppShellProps {
  locale: string;
  children: ReactNode;
}

/**
 * Server component that composes the full authenticated shell. Reads:
 * - current user (mocked by lib/auth),
 * - open-findings count (for sidebar badge),
 * - unread AI-insights count (for header bell),
 * - recent entities (command palette seed),
 * - sidebar collapse state (from the `audit.shell.collapsed` cookie).
 *
 * Everything is passed down as plain props so no sensitive server module
 * leaks into a client bundle.
 */
export async function AppShell({ locale, children }: AppShellProps) {
  const [user, openFindingsCount, unreadInsights, recent, cookieStore] =
    await Promise.all([
      getCurrentUser(),
      getOpenFindingsCount(),
      getUnreadInsightsCount(),
      getRecentEntities(locale),
      cookies(),
    ]);

  const initialCollapsed = cookieStore.get(SHELL_COOKIE_NAME)?.value === '1';
  const renderedAt = new Date().toISOString();

  return (
    <ShellProvider initialCollapsed={initialCollapsed}>
      <div
        className={cn(
          'flex h-screen w-full overflow-hidden bg-bg-base text-fg-primary',
        )}
      >
        <Sidebar
          user={user}
          openFindingsCount={openFindingsCount}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header user={user} unreadInsights={unreadInsights} />
          <main
            id="main"
            className="flex-1 overflow-auto bg-bg-base"
          >
            {children}
          </main>
          <LiveStatusBar user={user} renderedAt={renderedAt} />
        </div>
      </div>
      <CommandPalette recent={recent} />
    </ShellProvider>
  );
}
