/**
 * URL-search-params helpers for pagination/sort/filter.
 *
 * Intentionally free of `server-only` / `"use server"` so both RSC
 * pages and client components can reuse the same parsing + encoding
 * logic.
 */

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

export interface SortParams {
  sortBy?: string;
  sortDir: 'asc' | 'desc';
}

/**
 * Accepts `URLSearchParams`, the `searchParams` prop shape from an RSC
 * page, or a plain object — returns a uniform `URLSearchParams`.
 */
export function toSearchParams(
  input:
    | URLSearchParams
    | Record<string, string | string[] | undefined>
    | undefined,
): URLSearchParams {
  if (!input) return new URLSearchParams();
  if (input instanceof URLSearchParams) return input;
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const v of value) sp.append(key, v);
    } else {
      sp.set(key, value);
    }
  }
  return sp;
}

export function parsePagination(
  input: URLSearchParams | Record<string, string | string[] | undefined>,
  defaults: { page?: number; limit?: number } = {},
): PaginationParams {
  const sp = toSearchParams(input);
  const page = clampInt(sp.get('page'), defaults.page ?? 1, 1, 10_000);
  const limit = clampInt(sp.get('limit'), defaults.limit ?? 25, 1, 200);
  return { page, limit, offset: (page - 1) * limit };
}

export function parseSort(
  input: URLSearchParams | Record<string, string | string[] | undefined>,
  allowedKeys: readonly string[],
  defaults: { sortBy?: string; sortDir?: 'asc' | 'desc' } = {},
): SortParams {
  const sp = toSearchParams(input);
  const raw = sp.get('sortBy');
  const sortBy = raw && allowedKeys.includes(raw) ? raw : defaults.sortBy;
  const sortDirRaw = sp.get('sortDir') ?? defaults.sortDir ?? 'desc';
  const sortDir: 'asc' | 'desc' = sortDirRaw === 'asc' ? 'asc' : 'desc';
  return { sortBy, sortDir };
}

/** Read a string param, returning undefined if empty/missing. */
export function readString(
  input: URLSearchParams | Record<string, string | string[] | undefined>,
  key: string,
): string | undefined {
  const sp = toSearchParams(input);
  const value = sp.get(key);
  if (value === null || value.trim() === '') return undefined;
  return value;
}

/** Read an integer param, returning undefined if missing or NaN. */
export function readInt(
  input: URLSearchParams | Record<string, string | string[] | undefined>,
  key: string,
): number | undefined {
  const raw = readString(input, key);
  if (raw === undefined) return undefined;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** Read a repeated param as an array (falls back to []). */
export function readArray(
  input: URLSearchParams | Record<string, string | string[] | undefined>,
  key: string,
): string[] {
  const sp = toSearchParams(input);
  return sp.getAll(key).filter((v) => v.length > 0);
}

/** Read an ISO date param, returning undefined if invalid. */
export function readDate(
  input: URLSearchParams | Record<string, string | string[] | undefined>,
  key: string,
): Date | undefined {
  const raw = readString(input, key);
  if (raw === undefined) return undefined;
  const d = new Date(raw);
  return Number.isFinite(d.getTime()) ? d : undefined;
}

/**
 * Build a relative URL for the same page with some query params
 * overridden. Handy for pagination / sort toggles in server-rendered
 * tables.
 */
export function withParams(
  current:
    | URLSearchParams
    | Record<string, string | string[] | undefined>
    | undefined,
  patch: Record<string, string | number | undefined | null>,
): string {
  const sp = toSearchParams(current);
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined || value === null || value === '') {
      sp.delete(key);
    } else {
      sp.set(key, String(value));
    }
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

function clampInt(
  raw: string | null | undefined,
  fallback: number,
  min: number,
  max: number,
): number {
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
