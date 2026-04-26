'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { getCurrentUser, setCurrentUserForDemo } from '@/lib/auth';
import { prisma } from '@/lib/db';
import {
  createActivityLogInput,
  cuid,
  type ServerActionResult,
} from '@/lib/zod';

import {
  fail,
  handleActionError,
  logActivity,
  ok,
  validate,
} from './_shared';

const impersonateUserInput = z.object({ userId: cuid });

const switchPlantInput = z.object({
  plantCode: z.string().min(1).max(16),
});

const triggerActivityLogInput = createActivityLogInput;

/**
 * DEMO-only: swaps the in-memory "current user" to the target. A real
 * deployment would mint a new session token via the auth provider.
 */
export async function impersonateUser(
  input: unknown,
): Promise<ServerActionResult<{ id: string; name: string }>> {
  try {
    const v = validate(impersonateUserInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const swapped = await setCurrentUserForDemo(v.data.userId);
    if (!swapped) return fail('not_found', 'User not found');
    await logActivity({
      action: 'admin.impersonate',
      entityType: 'User',
      entityId: swapped.id,
      diff: { impersonated: swapped.email },
    });
    revalidatePath('/[locale]', 'layout');
    return ok({ id: swapped.id, name: swapped.name });
  } catch (err) {
    return handleActionError(err);
  }
}

export async function switchPlant(
  input: unknown,
): Promise<ServerActionResult<{ id: string; plantCode: string }>> {
  try {
    const v = validate(switchPlantInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const user = await getCurrentUser();
    const plant = await prisma.plant.findFirst({
      where: { code: v.data.plantCode },
      select: { id: true, code: true },
    });
    if (!plant) return fail('not_found', 'Plant not found');
    const persistedUser = user.id.startsWith('demo-')
      ? null
      : await prisma.user.findUnique({ where: { id: user.id } });
    if (persistedUser) {
      await prisma.user.update({
        where: { id: persistedUser.id },
        data: { plantCode: plant.code },
      });
    }
    await logActivity({
      action: 'admin.switchPlant',
      entityType: 'Plant',
      entityId: plant.id,
      diff: { user: user.id, from: user.plantCode, to: plant.code },
    });
    revalidatePath('/[locale]', 'layout');
    return ok({ id: plant.id, plantCode: plant.code });
  } catch (err) {
    return handleActionError(err);
  }
}

/**
 * Low-level action the UI can call to log any custom admin / debug
 * event. Every other action calls `logActivity` internally.
 */
export async function triggerActivityLog(
  input: unknown,
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const v = validate(triggerActivityLogInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const user = await getCurrentUser();
    const row = await prisma.activityLog.create({
      data: {
        actorId:
          v.data.actorId ??
          (user.id.startsWith('demo-') ? null : user.id),
        action: v.data.action,
        entityType: v.data.entityType,
        entityId: v.data.entityId,
        diff:
          typeof v.data.diff === 'string'
            ? v.data.diff
            : v.data.diff
            ? JSON.stringify(v.data.diff)
            : null,
        ip: v.data.ip,
        userAgent: v.data.userAgent,
      },
      select: { id: true },
    });
    return ok(row);
  } catch (err) {
    return handleActionError(err);
  }
}
