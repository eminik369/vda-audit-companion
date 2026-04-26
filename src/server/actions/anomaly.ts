'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { detectAnomalies } from '@/lib/ai/detectAnomalies';
import { prisma } from '@/lib/db';
import { cuid, mediumString, type ServerActionResult } from '@/lib/zod';

import {
  fail,
  handleActionError,
  logActivity,
  ok,
  validate,
} from './_shared';

const runAnomalyDetectionInput = z.object({
  lotId: cuid,
  testType: z.string().max(120).optional(),
});

const acknowledgeAnomalyInput = z.object({
  aiSuggestionId: cuid,
  accepted: z.boolean(),
  note: mediumString.optional(),
});

export async function runAnomalyDetection(
  input: unknown,
): Promise<
  ServerActionResult<{
    aiSuggestionId: string;
    anomalies: number;
    score: number;
  }>
> {
  try {
    const v = validate(runAnomalyDetectionInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const result = await detectAnomalies({
      lotId: v.data.lotId,
      testType: v.data.testType,
    });

    const confidence =
      result.anomalies.length === 0
        ? 0.4
        : Math.min(
            0.95,
            result.anomalies.reduce((acc, a) => acc + a.confidence, 0) /
              result.anomalies.length,
          );

    const suggestion = await prisma.aiSuggestion.create({
      data: {
        kind: 'ANOMALY',
        subjectType: 'Lot',
        subjectId: v.data.lotId,
        payload: JSON.stringify({
          anomalies: result.anomalies,
          score: result.score,
          testType: v.data.testType,
          decision: 'PENDING',
        }),
        citations: '[]',
        confidence,
        rationale: composeRationale(result.anomalies.length, result.score),
      },
      select: { id: true },
    });

    await logActivity({
      action: 'AI_SUGGESTION',
      entityType: 'Lot',
      entityId: v.data.lotId,
      diff: {
        kind: 'ANOMALY',
        anomalies: result.anomalies.length,
        score: result.score,
      },
    });

    revalidatePath(`/[locale]/anomaly`);
    return ok({
      aiSuggestionId: suggestion.id,
      anomalies: result.anomalies.length,
      score: result.score,
    });
  } catch (err) {
    return handleActionError(err);
  }
}

export async function acknowledgeAnomaly(
  input: unknown,
): Promise<ServerActionResult<{ id: string; accepted: boolean }>> {
  try {
    const v = validate(acknowledgeAnomalyInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const suggestion = await prisma.aiSuggestion.findUnique({
      where: { id: v.data.aiSuggestionId },
      select: { id: true, kind: true, subjectId: true },
    });
    if (!suggestion) return fail('not_found', 'AiSuggestion not found');
    const updated = await prisma.aiSuggestion.update({
      where: { id: suggestion.id },
      data: {
        accepted: v.data.accepted,
        reviewedAt: new Date(),
        rationale: v.data.note ?? undefined,
      },
      select: { id: true, accepted: true },
    });
    await logActivity({
      action: 'anomaly.acknowledge',
      entityType: 'AiSuggestion',
      entityId: suggestion.id,
      diff: {
        accepted: v.data.accepted,
        lotId: suggestion.subjectId,
        note: v.data.note,
      },
    });
    revalidatePath('/[locale]/anomaly');
    return ok({ id: updated.id, accepted: updated.accepted ?? false });
  } catch (err) {
    return handleActionError(err);
  }
}

function composeRationale(count: number, score: number): string {
  if (count === 0) return 'No anomalies detected; lot is statistically stable.';
  return `${count} anomaly event(s) detected with a lot-level severity score of ${score.toFixed(
    2,
  )}. Requires human review before release.`;
}
