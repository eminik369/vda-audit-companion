import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for composing Tailwind class names with clsx + tailwind-merge.
 * Resolves conflicting utilities in favor of the last one written.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
