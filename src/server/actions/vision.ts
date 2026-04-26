'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { detectDefects } from '@/lib/ai/detectDefects';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import {
  cuid,
  mediumString,
  reviewVisionInput,
  type ServerActionResult,
} from '@/lib/zod';

import {
  fail,
  handleActionError,
  logActivity,
  ok,
  validate,
} from './_shared';

const runVisionOnLotInput = z.object({
  lotId: cuid.optional(),
  inspectionId: cuid,
});

const flagVisionDefectInput = z.object({
  inspectionId: cuid,
  reason: mediumString,
  proposedClass: z.enum(['A', 'B', 'C']).optional(),
});

export async function runVisionOnLot(
  input: unknown,
): Promise<
  ServerActionResult<{
    aiSuggestionId: string;
    overallResult: string;
    defects: number;
  }>
> {
  try {
    const v = validate(runVisionOnLotInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const detection = await detectDefects({
      lotId: v.data.lotId,
      inspectionId: v.data.inspectionId,
    });

    const suggestion = await prisma.aiSuggestion.create({
      data: {
        kind: 'DEFECT_CLASS',
        subjectType: 'VisionInspection',
        subjectId: v.data.inspectionId,
        payload: JSON.stringify({
          defects: detection.defects,
          overallResult: detection.overallResult,
          decision: 'PENDING',
        }),
        citations: '[]',
        confidence:
          detection.defects.reduce(
            (acc, d) => Math.max(acc, d.confidence),
            0,
          ) || 0.5,
        rationale:
          detection.defects.length === 0
            ? 'No defects detected'
            : `${detection.defects.length} defect(s) detected; awaiting human review.`,
      },
      select: { id: true },
    });

    await logActivity({
      action: 'AI_SUGGESTION',
      entityType: 'VisionInspection',
      entityId: v.data.inspectionId,
      diff: {
        kind: 'VISION_DEFECT',
        defects: detection.defects.length,
        overallResult: detection.overallResult,
      },
    });

    revalidatePath(`/[locale]/vision/${v.data.inspectionId}`);
    return ok({
      aiSuggestionId: suggestion.id,
      overallResult: detection.overallResult,
      defects: detection.defects.length,
    });
  } catch (err) {
    return handleActionError(err);
  }
}

export async function markVisionReviewed(
  input: unknown,
): Promise<ServerActionResult<{ id: string; reviewedAt: string }>> {
  try {
    const v = validate(reviewVisionInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const user = await getCurrentUser();
    const inspection = await prisma.visionInspection.findUnique({
      where: { id: v.data.inspectionId },
      select: { id: true },
    });
    if (!inspection) return fail('not_found', 'Inspection not found');
    const updated = await prisma.visionInspection.update({
      where: { id: inspection.id },
      data: {
        humanAgrees: v.data.humanAgrees,
        overallDefectClass: v.data.overrideClass ?? undefined,
        reviewedById: user.id,
        reviewedAt: new Date(),
      },
      select: { id: true, reviewedAt: true },
    });
    await logActivity({
      action: 'vision.review',
      entityType: 'VisionInspection',
      entityId: inspection.id,
      diff: {
        humanAgrees: v.data.humanAgrees,
        overrideClass: v.data.overrideClass,
        note: v.data.note,
      },
    });
    revalidatePath(`/[locale]/vision/${inspection.id}`);
    return ok({
      id: updated.id,
      reviewedAt: (updated.reviewedAt ?? new Date()).toISOString(),
    });
  } catch (err) {
    return handleActionError(err);
  }
}

/**
 * Human-initiated flag: lodges an AI suggestion that the current
 * detection is wrong / missed. Never mutates the inspection — audit
 * team decides whether to override the class.
 */
export async function flagVisionDefect(
  input: unknown,
): Promise<ServerActionResult<{ aiSuggestionId: string }>> {
  try {
    const v = validate(flagVisionDefectInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const inspection = await prisma.visionInspection.findUnique({
      where: { id: v.data.inspectionId },
      select: { id: true },
    });
    if (!inspection) return fail('not_found', 'Inspection not found');
    const suggestion = await prisma.aiSuggestion.create({
      data: {
        kind: 'DEFECT_CLASS',
        subjectType: 'VisionInspection',
        subjectId: inspection.id,
        payload: JSON.stringify({
          flaggedReason: v.data.reason,
          proposedClass: v.data.proposedClass,
          decision: 'PENDING',
        }),
        citations: '[]',
        confidence: 0.5,
        rationale: v.data.reason,
      },
      select: { id: true },
    });
    await logActivity({
      action: 'AI_SUGGESTION',
      entityType: 'VisionInspection',
      entityId: inspection.id,
      diff: { kind: 'MANUAL_FLAG', reason: v.data.reason },
    });
    revalidatePath(`/[locale]/vision/${inspection.id}`);
    return ok({ aiSuggestionId: suggestion.id });
  } catch (err) {
    return handleActionError(err);
  }
}
