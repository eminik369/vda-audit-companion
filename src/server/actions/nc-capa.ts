'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import {
  capaStatusEnum,
  completeCapaInput,
  createCapaStepInput,
  cuid,
  mediumString,
  ncStatusEnum,
  updateCapaStepInput,
  updateNcStatusInput,
  type ServerActionResult,
} from '@/lib/zod';

import {
  fail,
  handleActionError,
  logActivity,
  ok,
  validate,
} from './_shared';

const createNcInput = z.object({
  findingId: cuid,
  ownerId: cuid,
  classification: z.enum(['A', 'B', 'C']),
  containment: mediumString.optional(),
  linkedLotIds: z.array(cuid).default([]),
});

const verifyEffectivenessInput = completeCapaInput.extend({
  note: mediumString.optional(),
});

const reopenNcInput = z.object({
  ncId: cuid,
  reason: mediumString,
});

export async function createNc(
  input: unknown,
): Promise<ServerActionResult<{ id: string; ncNumber: string }>> {
  try {
    const v = validate(createNcInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const finding = await prisma.finding.findUnique({
      where: { id: v.data.findingId },
      include: { nonconformity: true },
    });
    if (!finding) return fail('not_found', 'Finding not found');
    if (finding.nonconformity) {
      return fail('conflict', 'Finding already linked to NC');
    }
    const year = new Date().getFullYear();
    const counter = await prisma.nonconformity.count({
      where: { ncNumber: { startsWith: `NC-${year}-` } },
    });
    const ncNumber = `NC-${year}-${String(counter + 1).padStart(5, '0')}`;
    const nc = await prisma.nonconformity.create({
      data: {
        findingId: finding.id,
        ncNumber,
        ownerId: v.data.ownerId,
        classification: v.data.classification,
        status: v.data.containment ? 'CONTAINMENT' : 'OPEN',
        containment: v.data.containment,
        linkedLotIds: JSON.stringify(v.data.linkedLotIds),
      },
      select: { id: true, ncNumber: true },
    });
    await logActivity({
      action: 'nc.create',
      entityType: 'Nonconformity',
      entityId: nc.id,
      diff: { findingId: finding.id, ncNumber },
    });
    revalidatePath('/[locale]/nc-capa');
    return ok(nc);
  } catch (err) {
    return handleActionError(err);
  }
}

export async function updateNcStatus(
  input: unknown,
): Promise<ServerActionResult<{ id: string; status: string }>> {
  try {
    const v = validate(updateNcStatusInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const nc = await prisma.nonconformity.findUnique({
      where: { id: v.data.ncId },
      select: { id: true, status: true },
    });
    if (!nc) return fail('not_found', 'NC not found');
    const updated = await prisma.nonconformity.update({
      where: { id: nc.id },
      data: { status: v.data.status },
      select: { id: true, status: true },
    });
    await logActivity({
      action: 'nc.status.update',
      entityType: 'Nonconformity',
      entityId: nc.id,
      diff: { from: nc.status, to: v.data.status },
    });
    revalidatePath('/[locale]/nc-capa');
    return ok(updated);
  } catch (err) {
    return handleActionError(err);
  }
}

export async function addCapaStep(
  input: unknown,
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const v = validate(createCapaStepInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const capa = await prisma.capaAction.findUnique({
      where: { id: v.data.capaId },
      select: { id: true },
    });
    if (!capa) return fail('not_found', 'CAPA not found');
    const step = await prisma.capaStep.upsert({
      where: {
        capaId_step: { capaId: capa.id, step: v.data.step },
      },
      update: {
        title: v.data.title,
        description: v.data.description,
        ownerId: v.data.ownerId,
        dueAt: v.data.dueAt,
      },
      create: {
        capaId: capa.id,
        step: v.data.step,
        title: v.data.title,
        description: v.data.description,
        ownerId: v.data.ownerId,
        dueAt: v.data.dueAt,
        status: 'TODO',
      },
      select: { id: true },
    });
    await logActivity({
      action: 'capa.step.addOrUpdate',
      entityType: 'CapaStep',
      entityId: step.id,
      diff: { step: v.data.step, title: v.data.title },
    });
    revalidatePath('/[locale]/nc-capa');
    return ok(step);
  } catch (err) {
    return handleActionError(err);
  }
}

export async function completeCapaStep(
  input: unknown,
): Promise<ServerActionResult<{ id: string; status: string }>> {
  try {
    const v = validate(updateCapaStepInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const step = await prisma.capaStep.findUnique({
      where: { id: v.data.stepId },
      select: { id: true, status: true, capaId: true },
    });
    if (!step) return fail('not_found', 'CAPA step not found');
    const updated = await prisma.capaStep.update({
      where: { id: step.id },
      data: {
        status: v.data.status,
        title: v.data.title,
        description: v.data.description,
        ownerId: v.data.ownerId,
        dueAt: v.data.dueAt,
        doneAt: v.data.doneAt ?? (v.data.status === 'DONE' ? new Date() : undefined),
        evidenceIds: v.data.evidenceIds
          ? JSON.stringify(v.data.evidenceIds)
          : undefined,
      },
      select: { id: true, status: true, capaId: true },
    });

    // Auto-progress CAPA.status if all steps are done
    if (updated.status === 'DONE') {
      const all = await prisma.capaStep.findMany({
        where: { capaId: updated.capaId },
        select: { status: true },
      });
      if (all.every((s) => s.status === 'DONE')) {
        await prisma.capaAction.update({
          where: { id: updated.capaId },
          data: { status: 'IN_PROGRESS' },
        });
      }
    }
    await logActivity({
      action: 'capa.step.update',
      entityType: 'CapaStep',
      entityId: step.id,
      diff: { from: step.status, to: v.data.status },
    });
    revalidatePath('/[locale]/nc-capa');
    return ok({ id: updated.id, status: updated.status });
  } catch (err) {
    return handleActionError(err);
  }
}

export async function verifyEffectiveness(
  input: unknown,
): Promise<ServerActionResult<{ id: string; status: string }>> {
  try {
    const v = validate(verifyEffectivenessInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const capa = await prisma.capaAction.findUnique({
      where: { id: v.data.capaId },
      include: { steps: { select: { status: true } }, nc: true },
    });
    if (!capa) return fail('not_found', 'CAPA not found');
    const allDone = capa.steps.every((s) => s.status === 'DONE');
    if (!allDone) {
      return fail(
        'conflict',
        'Cannot verify effectiveness until every 8D step is DONE',
      );
    }
    const updated = await prisma.capaAction.update({
      where: { id: capa.id },
      data: {
        status: 'VERIFIED',
        effectivenessScore: v.data.effectivenessScore,
        effectivenessVerifiedAt:
          v.data.effectivenessVerifiedAt ?? new Date(),
        actualCloseAt: new Date(),
      },
      select: { id: true, status: true, ncId: true },
    });
    await prisma.nonconformity.update({
      where: { id: updated.ncId },
      data: { status: 'VERIFICATION' },
    });
    await logActivity({
      action: 'capa.effectiveness.verify',
      entityType: 'CapaAction',
      entityId: capa.id,
      diff: {
        effectivenessScore: v.data.effectivenessScore,
        note: v.data.note,
      },
    });
    revalidatePath('/[locale]/nc-capa');
    return ok({ id: updated.id, status: updated.status });
  } catch (err) {
    return handleActionError(err);
  }
}

export async function reopenNc(
  input: unknown,
): Promise<ServerActionResult<{ id: string; status: string }>> {
  try {
    const v = validate(reopenNcInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const user = await getCurrentUser();
    const nc = await prisma.nonconformity.findUnique({
      where: { id: v.data.ncId },
      include: { capa: true },
    });
    if (!nc) return fail('not_found', 'NC not found');
    if (nc.status !== 'CLOSED') {
      return fail('conflict', `Cannot reopen NC in status ${nc.status}`);
    }
    const updated = await prisma.nonconformity.update({
      where: { id: nc.id },
      data: { status: 'OPEN' },
      select: { id: true, status: true },
    });
    if (nc.capa) {
      await prisma.capaAction.update({
        where: { id: nc.capa.id },
        data: { status: 'REOPENED' },
      });
    }
    await logActivity({
      action: 'nc.reopen',
      entityType: 'Nonconformity',
      entityId: nc.id,
      diff: { actor: user.id, reason: v.data.reason },
    });
    revalidatePath('/[locale]/nc-capa');
    return ok(updated);
  } catch (err) {
    return handleActionError(err);
  }
}
