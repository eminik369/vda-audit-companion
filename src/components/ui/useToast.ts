'use client';

import { useContext } from 'react';
import { ToastContext } from './ToastProvider';

/**
 * Hook: returns `{ toast, dismiss }` functions from the nearest
 * ToastProvider. Throws if called outside a provider.
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside a <ToastProvider />');
  }
  return ctx;
}
