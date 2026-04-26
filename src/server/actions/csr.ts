'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { gapAnalyzeCSR } from '@/lib/ai/gapAnalyzeCSR';
import { prisma } from '@/lib/db';
import {
  cuid,
  gapStatusEnum,
  mediumString,
  updateCsrGapStatusInput,
  type ServerActionResult,
} from '@/lib/zod';

import {
  fail,
  handleActionError,
  logActivity,
  ok,
  validate,
} from './_shared';

const runCsrGapAnalysisInput = z.object({
  csrId: cuid.optional(),
  programId: cuid.optional(),
});

const resolveGapInput = updateCsrGapStatusInput;

export async function runCsrGapAnalysis(
  input: unknown,
): Promise<
  ServerActionResult<{
    aiSuggestionId: string;
    gaps: number;
    coverageScore: number;
  }>
> {
  try {
    const v = validate(runCsrGapAnalysisInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    if (!v.data.csrId && !v.data.programId) {
      return fail(
        'validation',
        'Either csrId or programId must be provided',
      );
    }
    const result = await gapAnalyzeCSR({
      csrId: v.data.csrId,
      programId: v.data.programId,
    });

    const subjectType = v.data.programId
      ? 'AuditProgram'
      : 'AuditProgram';
    const subjectId = v.data.programId ?? v.data.csrId!;

    const suggestion = await prisma.aiSuggestion.create({
      data: {
        kind: 'CSR_GAP',
        subjectType,
        subjectId,
        payload: JSON.stringify({
          gaps: result.gaps,
          coverageScore: result.coverageScore,
          decision: 'PENDING',
        }),
        citations: '[]',
        confidence: Math.min(
          0.95,
          0.5 + Math.min(result.gaps.length, 10) * 0.04,
        ),
        rationale:
          result.gaps.length === 0
            ? 'No open gaps detected'
            : `${result.gaps.length} CSR gap(s) detected — coverage ${result.coverageScore.toFixed(
                2,
              )}`,
      },
      select: { id: true },
    });

    await logActivity({
      action: 'AI_SUGGESTION',
      entityType: 'AuditProgram',
      entityId: subjectId,
      diff: {
        kind: 'CSR_GAP',
        gaps: result.gaps.length,
        coverageScore: result.coverageScore,
      },
    });

    revalidatePath('/[locale]/csr');
    return ok({
      aiSuggestionId: suggestion.id,
      gaps: result.gaps.length,
      coverageScore: result.coverageScore,
    });
  } catch (err) {
    return handleActionError(err);
  }
}

export async function resolveGap(
  input: unknown,
): Promise<ServerActionResult<{ id: string; status: string }>> {
  try {
    const v = validate(resolveGapInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const gap = await prisma.csrGap.findUnique({
      where: { id: v.data.id },
      select: { id: true, status: true },
    });
    if (!gap) return fail('not_found', 'Gap not found');
    const updated = await prisma.csrGap.update({
      where: { id: gap.id },
      data: {
        status: v.data.status,
        notes: v.data.notes,
        resolvedAt:
          v.data.status === 'RESOLVED' ? new Date() : null,
      },
      select: { id: true, status: true },
    });
    await logActivity({
      action: 'csr.gap.update',
      entityType: 'CsrGap',
      entityId: gap.id,
      diff: {
        from: gap.status,
        to: v.data.status,
        notes: v.data.notes,
      },
    });
    revalidatePath('/[locale]/csr');
    return ok(updated);
  } catch (err) {
    return handleActionError(err);
  }
}
