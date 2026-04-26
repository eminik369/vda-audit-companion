'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import {
  completeAuditRunInput,
  cuid,
  isoDate,
  respondChecklistItemInput,
  startAuditRunInput,
  createEvidenceInput,
  type ServerActionResult,
} from '@/lib/zod';

import {
  fail,
  handleActionError,
  jsonArray,
  logActivity,
  ok,
  validate,
} from './_shared';

const rescheduleAuditPlanInput = z.object({
  planId: cuid,
  scheduledFor: isoDate,
  reason: z.string().max(2000).optional(),
});

const attachEvidenceInput = z.object({
  runId: cuid.optional(),
  findingId: cuid.optional(),
  checklistItemId: cuid.optional(),
  evidence: createEvidenceInput,
});

export async function startAuditRun(
  input: unknown,
): Promise<ServerActionResult<{ id: string; status: string }>> {
  try {
    const v = validate(startAuditRunInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const user = await getCurrentUser();
    const run = await prisma.auditRun.findUnique({
      where: { id: v.data.runId },
      select: { id: true, status: true },
    });
    if (!run) return fail('not_found', 'AuditRun not found');
    if (run.status !== 'SCHEDULED') {
      return fail(
        'conflict',
        `Cannot start run in status ${run.status}`,
      );
    }
    const updated = await prisma.auditRun.update({
      where: { id: run.id },
      data: { status: 'IN_PROGRESS', startedAt: new Date() },
      select: { id: true, status: true },
    });
    await logActivity({
      action: 'audit.run.start',
      entityType: 'AuditRun',
      entityId: run.id,
      diff: { actor: user.id, from: 'SCHEDULED', to: 'IN_PROGRESS' },
    });
    revalidatePath('/[locale]/audits', 'layout');
    revalidatePath(`/[locale]/audits/${run.id}`);
    return ok(updated);
  } catch (err) {
    return handleActionError(err);
  }
}

export async function saveChecklistItem(
  input: unknown,
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const v = validate(respondChecklistItemInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const existing = await prisma.checklistItem.findUnique({
      where: { id: v.data.itemId },
      select: {
        id: true,
        runId: true,
        response: true,
        responseNote: true,
        evidenceIds: true,
      },
    });
    if (!existing) return fail('not_found', 'Checklist item not found');

    const updated = await prisma.checklistItem.update({
      where: { id: v.data.itemId },
      data: {
        response: v.data.response,
        responseNote: v.data.note ?? null,
        evidenceIds: jsonArray(v.data.evidenceIds),
        scoredAt: new Date(),
      },
      select: { id: true, runId: true },
    });

    await logActivity({
      action: 'audit.checklist.respond',
      entityType: 'ChecklistItem',
      entityId: updated.id,
      diff: {
        before: {
          response: existing.response,
          note: existing.responseNote,
          evidenceIds: existing.evidenceIds,
        },
        after: {
          response: v.data.response,
          note: v.data.note ?? null,
          evidenceIds: v.data.evidenceIds,
        },
      },
    });

    if (updated.runId) {
      revalidatePath(`/[locale]/audits/${updated.runId}`);
    }
    return ok({ id: updated.id });
  } catch (err) {
    return handleActionError(err);
  }
}

export async function completeAuditRun(
  input: unknown,
): Promise<ServerActionResult<{ id: string; status: string }>> {
  try {
    const v = validate(completeAuditRunInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const user = await getCurrentUser();
    const run = await prisma.auditRun.findUnique({
      where: { id: v.data.runId },
      select: { id: true, status: true },
    });
    if (!run) return fail('not_found', 'AuditRun not found');
    if (run.status !== 'IN_PROGRESS') {
      return fail(
        'conflict',
        `Cannot complete run in status ${run.status}`,
      );
    }
    const updated = await prisma.auditRun.update({
      where: { id: run.id },
      data: {
        status: 'REPORTED',
        completedAt: new Date(),
        summary: v.data.summary,
        overallResult: v.data.overallResult,
      },
      select: { id: true, status: true },
    });
    await logActivity({
      action: 'audit.run.complete',
      entityType: 'AuditRun',
      entityId: run.id,
      diff: {
        actor: user.id,
        summaryLength: v.data.summary.length,
        overallResult: v.data.overallResult,
      },
    });
    revalidatePath('/[locale]/audits', 'layout');
    revalidatePath(`/[locale]/audits/${run.id}`);
    return ok(updated);
  } catch (err) {
    return handleActionError(err);
  }
}

export async function attachEvidence(
  input: unknown,
): Promise<ServerActionResult<{ evidenceId: string }>> {
  try {
    const v = validate(attachEvidenceInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const user = await getCurrentUser();

    const evidence = await prisma.evidence.create({
      data: {
        kind: v.data.evidence.kind,
        label: v.data.evidence.label,
        path: v.data.evidence.path,
        sha256: v.data.evidence.sha256,
        metadata: JSON.stringify(v.data.evidence.metadata ?? {}),
        capturedById: v.data.evidence.capturedById ?? user.id,
      },
      select: { id: true },
    });

    if (v.data.checklistItemId) {
      const item = await prisma.checklistItem.findUnique({
        where: { id: v.data.checklistItemId },
        select: { evidenceIds: true },
      });
      const ids = safeArr(item?.evidenceIds ?? '[]');
      ids.push(evidence.id);
      await prisma.checklistItem.update({
        where: { id: v.data.checklistItemId },
        data: { evidenceIds: jsonArray(Array.from(new Set(ids))) },
      });
    }
    if (v.data.findingId) {
      const finding = await prisma.finding.findUnique({
        where: { id: v.data.findingId },
        select: { evidenceIds: true },
      });
      const ids = safeArr(finding?.evidenceIds ?? '[]');
      ids.push(evidence.id);
      await prisma.finding.update({
        where: { id: v.data.findingId },
        data: { evidenceIds: jsonArray(Array.from(new Set(ids))) },
      });
    }

    await logActivity({
      action: 'evidence.attach',
      entityType: 'Evidence',
      entityId: evidence.id,
      diff: {
        runId: v.data.runId,
        findingId: v.data.findingId,
        checklistItemId: v.data.checklistItemId,
      },
    });

    if (v.data.runId) {
      revalidatePath(`/[locale]/audits/${v.data.runId}`);
    }
    if (v.data.findingId) {
      revalidatePath(`/[locale]/findings/${v.data.findingId}`);
    }
    return ok({ evidenceId: evidence.id });
  } catch (err) {
    return handleActionError(err);
  }
}

export async function rescheduleAuditPlan(
  input: unknown,
): Promise<ServerActionResult<{ id: string; scheduledFor: string }>> {
  try {
    const v = validate(rescheduleAuditPlanInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const plan = await prisma.auditPlan.findUnique({
      where: { id: v.data.planId },
      select: { id: true, scheduledFor: true },
    });
    if (!plan) return fail('not_found', 'AuditPlan not found');
    const updated = await prisma.auditPlan.update({
      where: { id: plan.id },
      data: { scheduledFor: v.data.scheduledFor },
      select: { id: true, scheduledFor: true },
    });
    await logActivity({
      action: 'audit.plan.reschedule',
      entityType: 'AuditPlan',
      entityId: plan.id,
      diff: {
        from: plan.scheduledFor,
        to: v.data.scheduledFor,
        reason: v.data.reason,
      },
    });
    revalidatePath('/[locale]/audits', 'layout');
    return ok({
      id: updated.id,
      scheduledFor: updated.scheduledFor.toISOString(),
    });
  } catch (err) {
    return handleActionError(err);
  }
}

function safeArr(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}
