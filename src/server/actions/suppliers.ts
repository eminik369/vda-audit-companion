'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { prisma } from '@/lib/db';
import {
  cuid,
  isoDate,
  shortString,
  tisaxStatusEnum,
  type ServerActionResult,
} from '@/lib/zod';

import {
  fail,
  handleActionError,
  logActivity,
  ok,
  validate,
} from './_shared';

const updateSupplierRiskScoreInput = z.object({
  supplierId: cuid,
  riskScore: z.number().int().min(0).max(100).optional(),
  recompute: z.boolean().default(false),
});

const addTisaxEvidenceInput = z.object({
  supplierId: cuid,
  tisaxStatus: tisaxStatusEnum,
  tisaxLabel: shortString.optional(),
  tisaxExpiresAt: isoDate.optional(),
  documentId: cuid.optional(),
});

/**
 * Risk scoring mirrors the formula documented in backend-plan.md §5.
 */
export async function updateSupplierRiskScore(
  input: unknown,
): Promise<
  ServerActionResult<{ id: string; riskScore: number; computed: boolean }>
> {
  try {
    const v = validate(updateSupplierRiskScoreInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const supplier = await prisma.supplier.findUnique({
      where: { id: v.data.supplierId },
    });
    if (!supplier) return fail('not_found', 'Supplier not found');

    let riskScore = v.data.riskScore ?? supplier.riskScore;
    let computed = false;

    if (v.data.recompute) {
      computed = true;
      const ncCount = await prisma.nonconformity.count({
        where: {
          finding: {
            run: {
              plan: {
                product: {
                  suppliers: {
                    some: { supplierId: supplier.id },
                  },
                },
              },
            },
          },
          createdAt: {
            gte: new Date(
              Date.now() - 12 * 30 * 24 * 60 * 60 * 1000,
            ),
          },
        },
      });
      const rejectedLotCount = await prisma.lot.count({
        where: { supplierId: supplier.id, status: 'REJECTED' },
      });
      const totalLotCount = await prisma.lot.count({
        where: { supplierId: supplier.id },
      });
      const lotRejectRate =
        totalLotCount > 0 ? rejectedLotCount / totalLotCount : 0;

      let score = 0;
      score +=
        supplier.tier === 1 ? 5 : supplier.tier === 2 ? 15 : 25;
      score +=
        supplier.tisaxStatus === 'ACTIVE'
          ? 0
          : supplier.tisaxStatus === 'EXPIRING'
          ? 8
          : supplier.tisaxStatus === 'EXPIRED'
          ? 20
          : 15;
      score += supplier.iatfCertified ? 0 : 15;
      score += supplier.iso9001 ? 0 : 8;
      score += Math.min(20, ncCount * 2);
      score += Math.round(lotRejectRate * 30);
      riskScore = Math.max(0, Math.min(100, score));
    }

    const updated = await prisma.supplier.update({
      where: { id: supplier.id },
      data: {
        riskScore,
        riskLastComputedAt: computed ? new Date() : undefined,
      },
      select: { id: true, riskScore: true },
    });
    await logActivity({
      action: 'supplier.risk.update',
      entityType: 'Supplier',
      entityId: supplier.id,
      diff: {
        from: supplier.riskScore,
        to: updated.riskScore,
        computed,
      },
    });
    revalidatePath('/[locale]/suppliers');
    revalidatePath(`/[locale]/suppliers/${supplier.id}`);
    return ok({ id: updated.id, riskScore: updated.riskScore, computed });
  } catch (err) {
    return handleActionError(err);
  }
}

export async function addTisaxEvidence(
  input: unknown,
): Promise<ServerActionResult<{ id: string; tisaxStatus: string }>> {
  try {
    const v = validate(addTisaxEvidenceInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const supplier = await prisma.supplier.findUnique({
      where: { id: v.data.supplierId },
      select: { id: true, tisaxStatus: true },
    });
    if (!supplier) return fail('not_found', 'Supplier not found');
    const updated = await prisma.supplier.update({
      where: { id: supplier.id },
      data: {
        tisaxStatus: v.data.tisaxStatus,
        tisaxLabel: v.data.tisaxLabel,
        tisaxExpiresAt: v.data.tisaxExpiresAt,
      },
      select: { id: true, tisaxStatus: true },
    });
    if (v.data.documentId) {
      await prisma.document.update({
        where: { id: v.data.documentId },
        data: { supplierId: supplier.id },
      });
    }
    await logActivity({
      action: 'supplier.tisax.update',
      entityType: 'Supplier',
      entityId: supplier.id,
      diff: {
        from: supplier.tisaxStatus,
        to: v.data.tisaxStatus,
        documentId: v.data.documentId,
      },
    });
    revalidatePath(`/[locale]/suppliers/${supplier.id}`);
    return ok(updated);
  } catch (err) {
    return handleActionError(err);
  }
}
