'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { suggestRootCause as suggestRootCauseAi } from '@/lib/ai/suggestRootCause';
import { prisma } from '@/lib/db';
import {
  cuid,
  localeSchema,
  mediumString,
  shortString,
  type ServerActionResult,
} from '@/lib/zod';

import {
  fail,
  handleActionError,
  logActivity,
  ok,
  validate,
} from './_shared';

const suggestRootCauseInput = z.object({
  findingId: cuid,
  locale: localeSchema.default('it'),
});

const saveRcaHypothesisInput = z.object({
  findingId: cuid,
  hypothesisId: z.string().min(1).max(200),
  title: shortString,
  explanation: mediumString,
  evidenceFor: z.array(z.string()).default([]),
  evidenceAgainst: z.array(z.string()).default([]),
  likelihoodScore: z.number().min(0).max(1),
  adoptedBy: cuid.optional(),
  accepted: z.boolean().default(false),
});

export async function suggestRootCause(
  input: unknown,
): Promise<
  ServerActionResult<{
    aiSuggestionId: string;
    hypothesesCount: number;
    similarCount: number;
  }>
> {
  try {
    const v = validate(suggestRootCauseInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const finding = await prisma.finding.findUnique({
      where: { id: v.data.findingId },
      select: { id: true },
    });
    if (!finding) return fail('not_found', 'Finding not found');

    const result = await suggestRootCauseAi({
      findingId: finding.id,
      locale: v.data.locale,
    });

    const topConfidence =
      result.hypotheses[0]?.likelihoodScore ?? 0.5;

    const suggestion = await prisma.aiSuggestion.create({
      data: {
        kind: 'ROOT_CAUSE',
        subjectType: 'Finding',
        subjectId: finding.id,
        payload: JSON.stringify({
          hypotheses: result.hypotheses,
          similarCases: result.similarCases,
          decision: 'PENDING',
        }),
        citations: '[]',
        confidence: topConfidence,
        rationale:
          result.hypotheses[0]?.explanation ??
          'No hypotheses generated — check DB coverage.',
      },
      select: { id: true },
    });

    await logActivity({
      action: 'AI_SUGGESTION',
      entityType: 'Finding',
      entityId: finding.id,
      diff: {
        kind: 'ROOT_CAUSE',
        hypotheses: result.hypotheses.length,
        similarCases: result.similarCases.length,
      },
    });

    revalidatePath(`/[locale]/rca/${finding.id}`);
    return ok({
      aiSuggestionId: suggestion.id,
      hypothesesCount: result.hypotheses.length,
      similarCount: result.similarCases.length,
    });
  } catch (err) {
    return handleActionError(err);
  }
}

/**
 * Persist the auditor's pick (or edit) of an RCA hypothesis. We do NOT
 * change the Finding state here — that happens when they promote to
 * NC / close the finding with a resolution note.
 */
export async function saveRcaHypothesis(
  input: unknown,
): Promise<ServerActionResult<{ aiSuggestionId: string }>> {
  try {
    const v = validate(saveRcaHypothesisInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const finding = await prisma.finding.findUnique({
      where: { id: v.data.findingId },
      select: { id: true },
    });
    if (!finding) return fail('not_found', 'Finding not found');
    const suggestion = await prisma.aiSuggestion.create({
      data: {
        kind: 'ROOT_CAUSE',
        subjectType: 'Finding',
        subjectId: finding.id,
        payload: JSON.stringify({
          hypothesisId: v.data.hypothesisId,
          title: v.data.title,
          explanation: v.data.explanation,
          evidenceFor: v.data.evidenceFor,
          evidenceAgainst: v.data.evidenceAgainst,
          likelihoodScore: v.data.likelihoodScore,
          accepted: v.data.accepted,
          decision: v.data.accepted ? 'ACCEPTED' : 'PENDING',
        }),
        citations: '[]',
        confidence: v.data.likelihoodScore,
        rationale: v.data.explanation,
        accepted: v.data.accepted ? true : null,
        reviewedAt: v.data.accepted ? new Date() : null,
      },
      select: { id: true },
    });
    await logActivity({
      action: 'rca.save',
      entityType: 'Finding',
      entityId: finding.id,
      diff: {
        hypothesisId: v.data.hypothesisId,
        accepted: v.data.accepted,
      },
    });
    revalidatePath(`/[locale]/rca/${finding.id}`);
    return ok({ aiSuggestionId: suggestion.id });
  } catch (err) {
    return handleActionError(err);
  }
}
