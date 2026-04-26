'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { useTranslations } from 'next-intl';
import {
  AlertTriangle,
  ClipboardList,
  FileText,
  Search,
  Wrench,
} from 'lucide-react';
import { useRouter } from '@/i18n/routing';
import type { RecentEntity } from '@/server/queries/dashboard';
import { Kbd } from '@/components/ui/Kbd';
import { cn } from '@/lib/cn';
import { useShell } from './ShellProvider';

export interface CommandPaletteProps {
  recent: RecentEntity[];
}

const KIND_ICON: Record<RecentEntity['kind'], React.ElementType> = {
  audit: ClipboardList,
  finding: AlertTriangle,
  nc: Wrench,
  document: FileText,
};

interface Shortcut {
  keys: string[];
  labelKey: 'newAudit' | 'findFinding' | 'documents' | 'goDashboard' | 'goAudits' | 'help' | 'close';
  onSelect?: () => void;
}

/**
 * Full-screen command palette. Opens when the shell context
 * `commandPaletteOpen` flips true (triggered by ⌘K). All keyboard
 * interaction is self-contained; we trap focus inside the frame.
 */
export function CommandPalette({ recent }: CommandPaletteProps) {
  const tNav = useTranslations('nav');
  const tActions = useTranslations('actions');
  const tCommon = useTranslations('common');
  const { commandPaletteOpen, closeCommandPalette } = useShell();
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const previousActive = useRef<Element | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return recent;
    return recent.filter(
      (r) =>
        r.title.toLowerCase().includes(q) || r.id.toLowerCase().includes(q),
    );
  }, [query, recent]);

  // Reset local state every time the palette opens, focus input.
  useEffect(() => {
    if (!commandPaletteOpen) return;
    previousActive.current = document.activeElement;
    setQuery('');
    setActiveIdx(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(timer);
  }, [commandPaletteOpen]);

  // Return focus to the previously-focused element on close.
  useEffect(() => {
    if (commandPaletteOpen) return;
    const prev = previousActive.current as HTMLElement | null;
    if (prev && typeof prev.focus === 'function') {
      prev.focus();
    }
  }, [commandPaletteOpen]);

  // Focus-trap inside the frame. We listen for tab and wrap.
  const handleFrameKey = useCallback(
    (ev: ReactKeyboardEvent<HTMLDivElement>) => {
      if (ev.key !== 'Tab') return;
      const root = frameRef.current;
      if (!root) return;
      const focusables = root.querySelectorAll<HTMLElement>(
        'input, button, [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      if (ev.shiftKey) {
        if (document.activeElement === first) {
          ev.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          ev.preventDefault();
          first.focus();
        }
      }
    },
    [],
  );

  const activate = useCallback(
    (entity: RecentEntity | undefined) => {
      if (!entity) return;
      closeCommandPalette();
      router.push(entity.href);
    },
    [closeCommandPalette, router],
  );

  const handleInputKey = useCallback(
    (ev: ReactKeyboardEvent<HTMLInputElement>) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        closeCommandPalette();
        return;
      }
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
        return;
      }
      if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
        return;
      }
      if (ev.key === 'Enter') {
        ev.preventDefault();
        activate(filtered[activeIdx]);
        return;
      }
    },
    [activate, activeIdx, closeCommandPalette, filtered],
  );

  if (!commandPaletteOpen) return null;

  const shortcuts: Shortcut[] = [
    { keys: ['⌘', 'N'], labelKey: 'newAudit' },
    { keys: ['⌘', 'F'], labelKey: 'findFinding' },
    { keys: ['⌘', 'D'], labelKey: 'documents' },
    { keys: ['G', 'D'], labelKey: 'goDashboard' },
    { keys: ['G', 'A'], labelKey: 'goAudits' },
    { keys: ['?'], labelKey: 'help' },
    { keys: ['⎋'], labelKey: 'close' },
  ];

  const shortcutLabels: Record<Shortcut['labelKey'], string> = {
    newAudit: tActions('new') + ' · Audit',
    findFinding: tActions('search') + ' · ' + tNav('findings'),
    documents: tNav('documents'),
    goDashboard: tNav('dashboard'),
    goAudits: tNav('audits'),
    help: tNav('help'),
    close: tActions('close'),
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tNav('commandPalette')}
      className="fixed inset-0 z-50 flex items-start justify-center bg-bg-base/80 backdrop-blur-sm animate-fadeIn"
      onClick={closeCommandPalette}
    >
      <div
        ref={frameRef}
        role="document"
        onClick={(ev) => ev.stopPropagation()}
        onKeyDown={handleFrameKey}
        className={cn(
          'mt-[25vh] w-[min(92vw,720px)] overflow-hidden rounded-md border border-border-strong',
          'bg-bg-elevated shadow-2xl',
        )}
      >
        {/* Input */}
        <div className="flex h-12 items-center gap-3 border-b border-border bg-bg-surface px-4">
          <Search aria-hidden className="h-4 w-4 text-fg-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(ev) => {
              setQuery(ev.target.value);
              setActiveIdx(0);
            }}
            onKeyDown={handleInputKey}
            placeholder={tCommon('searchPlaceholder')}
            autoComplete="off"
            spellCheck={false}
            className={cn(
              'flex-1 bg-transparent font-sans text-md text-fg-primary outline-none',
              'placeholder:text-fg-subtle',
            )}
          />
          <Kbd>⎋</Kbd>
        </div>

        {/* Body: left recent / right shortcuts */}
        <div className="grid grid-cols-[480px_240px] max-h-[60vh]">
          <div className="border-r border-border-subtle overflow-y-auto">
            <div className="px-3 py-2 label-caps-2xs text-fg-subtle">
              {tNav('commandRecent')}
            </div>
            {filtered.length === 0 ? (
              <div className="px-4 py-6 text-sm text-fg-muted">
                {query
                  ? tCommon('noResultsFor', { query })
                  : tNav('commandEmpty')}
              </div>
            ) : (
              <ul role="listbox" aria-label={tNav('commandPalette')}>
                {filtered.slice(0, 8).map((entry, idx) => {
                  const Icon = KIND_ICON[entry.kind];
                  const active = idx === activeIdx;
                  return (
                    <li key={`${entry.kind}-${entry.id}`} role="option" aria-selected={active}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => activate(entry)}
                        className={cn(
                          'flex h-10 w-full items-center gap-3 px-3 text-left text-sm',
                          'transition-colors duration-cmd ease-cmd',
                          active
                            ? 'bg-bg-hover text-fg-primary'
                            : 'text-fg-muted hover:bg-bg-hover',
                        )}
                      >
                        <span className="truncate font-mono text-2xs uppercase text-fg-subtle">
                          {entry.id.slice(0, 8)}
                        </span>
                        <span className="min-w-0 flex-1 truncate">{entry.title}</span>
                        <Icon aria-hidden className="h-4 w-4 shrink-0 text-fg-faint" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="overflow-y-auto">
            <div className="px-3 py-2 label-caps-2xs text-fg-subtle">
              {tNav('commandShortcuts')}
            </div>
            <ul className="flex flex-col">
              {shortcuts.map((sc) => (
                <li
                  key={sc.labelKey}
                  className={cn(
                    'flex h-9 items-center gap-2 px-3 text-sm text-fg-muted',
                  )}
                >
                  <span className="inline-flex items-center gap-1">
                    {sc.keys.map((k, i) => (
                      <Kbd key={`${sc.labelKey}-${i}-${k}`}>{k}</Kbd>
                    ))}
                  </span>
                  <span className="truncate">{shortcutLabels[sc.labelKey]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
