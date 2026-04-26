'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

const COOKIE_NAME = 'audit.shell.collapsed';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

interface ShellContextValue {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
  toggleCollapsed: () => void;
  commandPaletteOpen: boolean;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
}

const ShellContext = createContext<ShellContextValue | null>(null);

export interface ShellProviderProps {
  initialCollapsed: boolean;
  children: ReactNode;
}

/**
 * Client context for the app shell:
 * - `collapsed` sidebar state (persisted in cookie `audit.shell.collapsed`).
 * - Global command-palette open/close that header and keyboard listeners share.
 */
export function ShellProvider({ initialCollapsed, children }: ShellProviderProps) {
  const [collapsed, setCollapsedState] = useState(initialCollapsed);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  const persistCollapsed = useCallback((value: boolean) => {
    if (typeof document === 'undefined') return;
    document.cookie = `${COOKIE_NAME}=${value ? '1' : '0'}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
  }, []);

  const setCollapsed = useCallback(
    (value: boolean) => {
      setCollapsedState(value);
      persistCollapsed(value);
    },
    [persistCollapsed],
  );

  const toggleCollapsed = useCallback(() => {
    setCollapsedState((prev) => {
      const next = !prev;
      persistCollapsed(next);
      return next;
    });
  }, [persistCollapsed]);

  const openCommandPalette = useCallback(() => setCommandPaletteOpen(true), []);
  const closeCommandPalette = useCallback(() => setCommandPaletteOpen(false), []);

  // Global ⌘K / Ctrl+K listener — always mounted so it works before the user
  // has hovered the header. CommandPalette also closes on Escape.
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const isMeta = ev.metaKey || ev.ctrlKey;
      if (isMeta && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        setCommandPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const value = useMemo<ShellContextValue>(
    () => ({
      collapsed,
      setCollapsed,
      toggleCollapsed,
      commandPaletteOpen,
      openCommandPalette,
      closeCommandPalette,
    }),
    [
      collapsed,
      setCollapsed,
      toggleCollapsed,
      commandPaletteOpen,
      openCommandPalette,
      closeCommandPalette,
    ],
  );

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}

export function useShell(): ShellContextValue {
  const ctx = useContext(ShellContext);
  if (!ctx) {
    throw new Error('useShell must be used within a <ShellProvider>');
  }
  return ctx;
}

export const SHELL_COOKIE_NAME = COOKIE_NAME;
