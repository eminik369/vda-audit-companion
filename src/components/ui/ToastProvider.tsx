'use client';

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Toast, type ToastVariant } from './Toast';

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export interface ToastItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  variant?: ToastVariant;
  durationMs?: number;
}

interface ToastContextValue {
  toast: (item: Omit<ToastItem, 'id'> & { id?: string }) => string;
  dismiss: (id: string) => void;
}

// Exported so consumer hooks (useToast) can read it without importing the Provider.
export const ToastContext = createContext<ToastContextValue | null>(null);

export interface ToastProviderProps {
  children: ReactNode;
  /** Default auto-dismiss duration in ms. Default 3000. */
  defaultDuration?: number;
  /** Maximum concurrent toasts displayed. Default 4. */
  max?: number;
}

/**
 * Provides the toast context + portal-rendered stack at bottom-right.
 * Auto-dismisses after `durationMs`; pauses when hovered.
 */
export function ToastProvider({
  children,
  defaultDuration = 3000,
  max = 4,
}: ToastProviderProps) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const pausedRef = useRef<Set<string>>(new Set());
  const timersRef = useRef<Map<string, { remaining: number; start: number; handle: ReturnType<typeof setTimeout> | null }>>(new Map());

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    const t = timersRef.current.get(id);
    if (t?.handle) clearTimeout(t.handle);
    timersRef.current.delete(id);
    pausedRef.current.delete(id);
  }, []);

  const schedule = useCallback(
    (id: string, remaining: number) => {
      const handle = setTimeout(() => dismiss(id), remaining);
      timersRef.current.set(id, {
        remaining,
        start: Date.now(),
        handle,
      });
    },
    [dismiss],
  );

  const toast = useCallback(
    (item: Omit<ToastItem, 'id'> & { id?: string }) => {
      const id = item.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const duration = item.durationMs ?? defaultDuration;
      setItems((prev) => {
        const next = [...prev, { ...item, id }];
        return next.slice(-max);
      });
      schedule(id, duration);
      return id;
    },
    [defaultDuration, max, schedule],
  );

  const setPaused = useCallback(
    (id: string, paused: boolean) => {
      const t = timersRef.current.get(id);
      if (!t) return;
      if (paused) {
        if (t.handle) clearTimeout(t.handle);
        const elapsed = Date.now() - t.start;
        timersRef.current.set(id, {
          remaining: Math.max(t.remaining - elapsed, 200),
          start: Date.now(),
          handle: null,
        });
        pausedRef.current.add(id);
      } else {
        pausedRef.current.delete(id);
        schedule(id, t.remaining);
      }
    },
    [schedule],
  );

  useEffect(
    () => () => {
      timersRef.current.forEach((t) => t.handle && clearTimeout(t.handle));
      timersRef.current.clear();
    },
    [],
  );

  const value = useMemo<ToastContextValue>(() => ({ toast, dismiss }), [toast, dismiss]);
  const mounted = useMounted();

  return (
    <ToastContext.Provider value={value}>
      {children}
      {mounted
        ? createPortal(
            <div className="pointer-events-none fixed bottom-3 right-3 z-[70] flex flex-col gap-2">
              {items.map((i) => (
                <div key={i.id} className="pointer-events-auto">
                  <Toast
                    variant={i.variant}
                    title={i.title}
                    description={i.description}
                    onDismiss={() => dismiss(i.id)}
                    onHoverChange={(hovered) => setPaused(i.id, hovered)}
                  />
                </div>
              ))}
            </div>,
            document.body,
          )
        : null}
    </ToastContext.Provider>
  );
}
