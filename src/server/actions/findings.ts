'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { classifyNc } from '@/lib/ai/classifyNc';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import {
  classifyFindingInput,
  closeFindingInput,
  createFindingInput,
  cuid,
  localeSchema,
  mediumString,
  promoteFindingToNcInput,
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

const suggestFindingClassInput = z.object({
  findingId: cuid,
  locale: localeSchema.default('it'),
});

const linkToNcInput = promoteFindingToNcInput;

export async function createFinding(
  input: unknown,
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const v = validate(createFindingInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const user = await getCurrentUser();
    const run = await prisma.auditRun.findUnique({
      where: { id: v.data.runId },
      select: { id: true, status: true },
    });
    if (!run) return fail('not_found', 'AuditRun not found');
    if (run.status === 'SIGNED' || run.status === 'CANCELLED') {
      return fail(
        'conflict',
        `Cannot add finding to run in status ${run.status}`,
      );
    }
    const finding = await prisma.finding.create({
      data: {
        runId: v.data.runId,
        checklistItemId: v.data.checklistItemId,
        authorId: user.id,
        title: v.data.title,
        description: v.data.description,
        classification: v.data.classification,
        severity: v.data.severity,
        clauseRef: v.data.clauseRef,
        status: 'OPEN',
        evidenceIds: jsonArray(v.data.evidenceIds),
        aiSuggested: v.data.aiSuggested,
        aiConfidence: v.data.aiConfidence,
      },
      select: { id: true },
    });
    await logActivity({
      action: 'finding.create',
      entityType: 'Finding',
      entityId: finding.id,
      diff: {
        runId: v.data.runId,
        classification: v.data.classification,
        severity: v.data.severity,
      },
    });
    revalidatePath(`/[locale]/audits/${v.data.runId}`);
    revalidatePath('/[locale]/findings');
    return ok({ id: finding.id });
  } catch (err) {
    return handleActionError(err);
  }
}

/**
 * Runs the deterministic classifier, stores the suggestion as a
 * PENDING AiSuggestion and — critically — does NOT change the
 * Finding's classification. A human must review the suggestion first.
 */
export async function classifyFinding(
  input: unknown,
): Promise<
  ServerActionResult<{
    aiSuggestionId: string;
    suggested: string;
    confidence: number;
    reasoning: string;
  }>
> {
  try {
    const v = validate(suggestFindingClassInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const finding = await prisma.finding.findUnique({
      where: { id: v.data.findingId },
      select: { id: true, title: true, description: true, runId: true },
    });
    if (!finding) return fail('not_found', 'Finding not found');

    const result = await classifyNc({
      title: finding.title,
      description: finding.description,
      locale: v.data.locale,
    });

    const suggestion = await prisma.aiSuggestion.create({
      data: {
        kind: 'DEFECT_CLASS',
        subjectType: 'Finding',
        subjectId: finding.id,
        payload: JSON.stringify({
          suggestedSeverity: result.suggestedSeverity,
          decision: 'PENDING',
        }),
        citations: '[]',
        confidence: result.confidence,
        rationale: result.reasoning,
      },
      select: { id: true },
    });

    await logActivity({
      action: 'AI_SUGGESTION',
      entityType: 'Finding',
      entityId: finding.id,
      diff: {
        kind: 'DEFECT_CLASS',
        suggested: result.suggestedSeverity,
        confidence: result.confidence,
      },
    });

    revalidatePath(`/[locale]/findings/${finding.id}`);
    return ok({
      aiSuggestionId: suggestion.id,
      suggested: result.suggestedSeverity,
      confidence: result.confidence,
      reasoning: result.reasoning,
    });
  } catch (err) {
    return handleActionError(err);
  }
}

/**
 * Accepts the AI suggestion into the Finding. Separate endpoint so the
 * human must take an explicit action (human-in-the-loop).
 */
const acceptClassifyInput = classifyFindingInput;

export async function acceptClassifyFinding(
  input: unknown,
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const v = validate(acceptClassifyInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const user = await getCurrentUser();
    const finding = await prisma.finding.update({
      where: { id: v.data.findingId },
      data: {
        classification: v.data.classification,
        aiSuggested: !!v.data.aiSuggestionId,
        aiConfidence: v.data.aiConfidence,
      },
      select: { id: true },
    });
    if (v.data.aiSuggestionId) {
      await prisma.aiSuggestion.update({
        where: { id: v.data.aiSuggestionId },
        data: {
          accepted: true,
          reviewedAt: new Date(),
          reviewedById: user.id,
        },
      });
    }
    await logActivity({
      action: 'finding.classify.accept',
      entityType: 'Finding',
      entityId: finding.id,
      diff: {
        classification: v.data.classification,
        aiSuggestionId: v.data.aiSuggestionId,
      },
    });
    revalidatePath(`/[locale]/findings/${finding.id}`);
    return ok(finding);
  } catch (err) {
    return handleActionError(err);
  }
}

export async function closeFinding(
  input: unknown,
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const v = validate(closeFindingInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const finding = await prisma.finding.findUnique({
      where: { id: v.data.findingId },
      select: { id: true, status: true, runId: true },
    });
    if (!finding) return fail('not_found', 'Finding not found');
    if (finding.status === 'CLOSED') {
      return fail('conflict', 'Finding already closed');
    }
    const updated = await prisma.finding.update({
      where: { id: finding.id },
      data: { status: 'CLOSED' },
      select: { id: true },
    });
    await logActivity({
      action: 'finding.close',
      entityType: 'Finding',
      entityId: finding.id,
      diff: { resolutionNote: v.data.resolutionNote },
    });
    revalidatePath(`/[locale]/findings/${finding.id}`);
    revalidatePath(`/[locale]/audits/${finding.runId}`);
    return ok(updated);
  } catch (err) {
    return handleActionError(err);
  }
}

/**
 * Promotes a finding into a Nonconformity and auto-scaffolds the 8D
 * CAPA skeleton (D1..D8, status TODO).
 */
export async function linkToNc(
  input: unknown,
): Promise<ServerActionResult<{ ncId: string; ncNumber: string }>> {
  try {
    const v = validate(linkToNcInput, input);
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
    const countThisYear = await prisma.nonconformity.count({
      where: {
        ncNumber: { startsWith: `NC-${year}-` },
      },
    });
    const ncNumber = `NC-${year}-${String(countThisYear + 1).padStart(5, '0')}`;

    const nc = await prisma.nonconformity.create({
      data: {
        findingId: finding.id,
        ncNumber,
        ownerId: v.data.ownerId,
        classification: finding.classification,
        status: v.data.containment ? 'CONTAINMENT' : 'OPEN',
        containment: v.data.containment,
        linkedLotIds: jsonArray(v.data.linkedLotIds),
      },
      select: { id: true, ncNumber: true },
    });

    const capa = await prisma.capaAction.create({
      data: {
        ncId: nc.id,
        status: 'OPEN',
        targetCloseAt: v.data.targetCloseAt,
      },
      select: { id: true },
    });

    const steps: Array<{ step: string; title: string; description: string }> =
      [
        {
          step: 'D1',
          title: 'Team',
          description: 'Define the cross-functional team responsible for the 8D.',
        },
        {
          step: 'D2',
          title: 'Problem description',
          description: 'Describe the problem using 5W2H / Is-Is not.',
        },
        {
          step: 'D3',
          title: 'Containment actions',
          description: 'Short-term containment to protect the customer.',
        },
        {
          step: 'D4',
          title: 'Root cause',
          description: 'Validated root cause analysis (5-Why / Fishbone).',
        },
        {
          step: 'D5',
          title: 'Corrective actions',
          description: 'Permanent corrective actions proposed.',
        },
        {
          step: 'D6',
          title: 'Implement actions',
          description: 'Implement corrective actions and verify on production.',
        },
        {
          step: 'D7',
          title: 'Prevent recurrence',
          description: 'Update standards, PFMEA, control plan.',
        },
        {
          step: 'D8',
          title: 'Team recognition',
          description: 'Recognise contributions and close out.',
        },
      ];
    await prisma.capaStep.createMany({
      data: steps.map((s) => ({
        capaId: capa.id,
        step: s.step,
        title: s.title,
        description: s.description,
        status: 'TODO',
      })),
    });

    await prisma.finding.update({
      where: { id: finding.id },
      data: { status: 'IN_PROGRESS' },
    });

    await logActivity({
      action: 'finding.promoteToNc',
      entityType: 'Finding',
      entityId: finding.id,
      diff: { ncNumber: nc.ncNumber, ownerId: v.data.ownerId },
    });

    revalidatePath(`/[locale]/findings/${finding.id}`);
    revalidatePath('/[locale]/nc-capa');
    return ok({ ncId: nc.id, ncNumber: nc.ncNumber });
  } catch (err) {
    return handleActionError(err);
  }
}

// Exported for convenience; some pages may want a light resolution note
// when not promoting to NC yet.
const noteInput = z.object({ findingId: cuid, note: mediumString });
export async function addFindingNote(
  input: unknown,
): Promise<ServerActionResult<{ ok: true }>> {
  try {
    const v = validate(noteInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    await logActivity({
      action: 'finding.note',
      entityType: 'Finding',
      entityId: v.data.findingId,
      diff: { note: v.data.note },
    });
    return ok({ ok: true });
  } catch (err) {
    return handleActionError(err);
  }
}
