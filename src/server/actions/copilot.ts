'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { docRag } from '@/lib/ai/docRag';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import {
  cuid,
  documentTypeEnum,
  localeSchema,
  type ServerActionResult,
} from '@/lib/zod';

import {
  fail,
  handleActionError,
  logActivity,
  ok,
  validate,
} from './_shared';

const askCopilotInput = z.object({
  query: z.string().min(3).max(2000),
  locale: localeSchema.default('it'),
  scope: z
    .object({
      documentIds: z.array(cuid).optional(),
      types: z.array(documentTypeEnum).optional(),
    })
    .optional(),
  subjectType: z
    .enum([
      'Finding',
      'Nonconformity',
      'VisionInspection',
      'Lot',
      'AuditProgram',
    ])
    .optional(),
  subjectId: z.string().optional(),
});

const logCopilotInteractionInput = z.object({
  aiSuggestionId: cuid,
  accepted: z.boolean(),
  feedback: z.string().max(4000).optional(),
});

export async function askCopilot(
  input: unknown,
): Promise<
  ServerActionResult<{
    aiSuggestionId: string;
    answer: string;
    citations: Array<{
      documentId: string;
      chunkId: string;
      snippet: string;
      clauseRef?: string;
      score: number;
    }>;
    noAnswer: boolean;
  }>
> {
  try {
    const v = validate(askCopilotInput, input);
    if (!v.ok) return { ok: false, error: v.error };

    const result = await docRag({
      query: v.data.query,
      locale: v.data.locale,
      scope: v.data.scope,
    });

    const subjectType = v.data.subjectType ?? 'AuditProgram';
    const subjectId = v.data.subjectId ?? 'copilot';

    const suggestion = await prisma.aiSuggestion.create({
      data: {
        kind: 'DOC_ANSWER',
        subjectType,
        subjectId,
        payload: JSON.stringify({
          query: v.data.query,
          answer: result.answer,
          noAnswer: result.noAnswer,
          decision: 'PENDING',
        }),
        citations: JSON.stringify(result.citations),
        confidence: result.noAnswer
          ? 0.1
          : Math.min(
              0.95,
              result.citations.reduce((acc, c) => Math.max(acc, c.score), 0) +
                0.2,
            ),
        rationale: result.noAnswer
          ? 'No matching chunks; cannot answer.'
          : 'Answer composed from retrieved chunks; please verify each citation.',
      },
      select: { id: true },
    });

    await logActivity({
      action: 'AI_SUGGESTION',
      entityType: subjectType,
      entityId: subjectId,
      diff: {
        kind: 'DOC_ANSWER',
        citations: result.citations.length,
        noAnswer: result.noAnswer,
      },
    });

    revalidatePath('/[locale]/copilot');
    return ok({
      aiSuggestionId: suggestion.id,
      answer: result.answer,
      citations: result.citations,
      noAnswer: result.noAnswer,
    });
  } catch (err) {
    return handleActionError(err);
  }
}

export async function logCopilotInteraction(
  input: unknown,
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const v = validate(logCopilotInteractionInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const user = await getCurrentUser();
    const updated = await prisma.aiSuggestion.update({
      where: { id: v.data.aiSuggestionId },
      data: {
        accepted: v.data.accepted,
        reviewedById: user.id,
        reviewedAt: new Date(),
        rationale: v.data.feedback,
      },
      select: { id: true },
    });
    await logActivity({
      action: 'copilot.feedback',
      entityType: 'AiSuggestion',
      entityId: updated.id,
      diff: { accepted: v.data.accepted, feedback: v.data.feedback },
    });
    return ok(updated);
  } catch (err) {
    return handleActionError(err);
  }
}
