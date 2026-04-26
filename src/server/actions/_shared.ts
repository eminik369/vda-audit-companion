import 'server-only';

import { ZodError, type ZodSchema } from 'zod';

import { prisma } from '@/lib/db';
import { AuthorizationError, getCurrentUser } from '@/lib/auth';
import type { ServerActionResult } from '@/lib/zod';

/**
 * Shared helpers used by every server action. Keep this file tiny —
 * actions should remain readable and hand-rolled.
 */

export function ok<T>(data: T): ServerActionResult<T> {
  return { ok: true, data };
}

export function fail(
  code: string,
  message: string,
  fieldErrors?: Record<string, string[]>,
): ServerActionResult<never> {
  return { ok: false, error: { code, message, fieldErrors } };
}

export interface ActionError {
  code: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
}

export function validate<TSchema extends ZodSchema<unknown>>(
  schema: TSchema,
  input: unknown,
):
  | { ok: true; data: ReturnType<TSchema['parse']> }
  | { ok: false; error: ActionError } {
  const result = schema.safeParse(input);
  if (result.success) {
    return {
      ok: true,
      data: result.data as ReturnType<TSchema['parse']>,
    };
  }
  const err = toFieldErrors(result.error);
  return {
    ok: false,
    error: {
      code: 'validation',
      message: 'Input validation failed',
      fieldErrors: err,
    },
  };
}

export function toFieldErrors(
  error: ZodError,
): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_root';
    if (!map[key]) map[key] = [];
    map[key].push(issue.message);
  }
  return map;
}

export function handleActionError(err: unknown): ServerActionResult<never> {
  if (err instanceof AuthorizationError) {
    return fail(err.code, err.message);
  }
  if (err instanceof ZodError) {
    return fail('validation', 'Input validation failed', toFieldErrors(err));
  }
  const message =
    err instanceof Error ? err.message : 'unexpected server error';
  return fail('internal', message);
}

/**
 * Persist an ActivityLog row. Swallows errors so a broken audit log
 * never blocks the primary action — errors surface in server logs.
 */
export async function logActivity(params: {
  action: string;
  entityType: string;
  entityId: string;
  diff?: unknown;
}): Promise<void> {
  try {
    const user = await getCurrentUser();
    await prisma.activityLog.create({
      data: {
        actorId: user.id.startsWith('demo-') ? null : user.id,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        diff:
          params.diff === undefined
            ? null
            : typeof params.diff === 'string'
            ? params.diff
            : JSON.stringify(params.diff),
      },
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[ActivityLog] failed to persist', params.action, err);
  }
}

/**
 * Serialises a JSON array for the SQLite-shaped "JSON string" columns
 * used across the schema (evidenceIds, clauseRefs, …).
 */
export function jsonArray(values: unknown[]): string {
  return JSON.stringify(values);
}
