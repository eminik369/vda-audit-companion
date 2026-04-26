'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { generateEvidencePack } from '@/lib/ai/generateEvidencePack';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { hmacSha256Hex, sha256Hex } from '@/lib/hash';
import {
  cuid,
  generateEvidencePackInput,
  signAuditPackageInput,
  type ServerActionResult,
} from '@/lib/zod';

import {
  fail,
  handleActionError,
  logActivity,
  ok,
  validate,
} from './_shared';

const unsealPackageInput = z.object({
  packageId: cuid,
  reason: z.string().min(3).max(2000),
});

const sealPackageInput = signAuditPackageInput;

export async function generateAuditPackage(
  input: unknown,
): Promise<
  ServerActionResult<{
    id: string;
    contentHash: string;
    version: number;
    coverageScore: number;
  }>
> {
  try {
    const v = validate(generateEvidencePackInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const run = await prisma.auditRun.findUnique({
      where: { id: v.data.runId },
      include: { package: true },
    });
    if (!run) return fail('not_found', 'AuditRun not found');
    if (run.package?.worm) {
      return fail('conflict', 'Package is sealed; unseal first.');
    }
    const pack = await generateEvidencePack({ auditRunId: v.data.runId });
    const version = (run.package?.version ?? 0) + 1;
    const upserted = await prisma.auditPackage.upsert({
      where: { runId: run.id },
      update: {
        version,
        manifest: JSON.stringify(pack.manifest),
        contentHash: pack.hash,
        worm: false,
        signedAt: null,
        signedById: null,
        signature: null,
        exportPath: `/exports/audit-pkg-${run.id}-v${version}.zip`,
      },
      create: {
        runId: run.id,
        version: 1,
        manifest: JSON.stringify(pack.manifest),
        contentHash: pack.hash,
        worm: false,
        exportPath: `/exports/audit-pkg-${run.id}-v1.zip`,
      },
      select: { id: true, version: true, contentHash: true },
    });
    await logActivity({
      action: 'package.generate',
      entityType: 'AuditPackage',
      entityId: upserted.id,
      diff: {
        runId: run.id,
        version: upserted.version,
        items: pack.items.length,
        coverageScore: pack.coverageScore,
      },
    });
    revalidatePath('/[locale]/reports');
    revalidatePath(`/[locale]/audits/${run.id}`);
    return ok({
      id: upserted.id,
      contentHash: upserted.contentHash,
      version: upserted.version,
      coverageScore: pack.coverageScore,
    });
  } catch (err) {
    return handleActionError(err);
  }
}

export async function sealPackage(
  input: unknown,
): Promise<
  ServerActionResult<{ id: string; signedAt: string; signature: string }>
> {
  try {
    const v = validate(sealPackageInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const pkg = await prisma.auditPackage.findUnique({
      where: { id: v.data.packageId },
      include: { run: true },
    });
    if (!pkg) return fail('not_found', 'Package not found');
    if (pkg.worm) return fail('conflict', 'Package already sealed');

    const manifestHash = sha256Hex(pkg.manifest);
    const signature = hmacSha256Hex(manifestHash);
    const now = new Date();
    const updated = await prisma.auditPackage.update({
      where: { id: pkg.id },
      data: {
        signedAt: now,
        signedById: v.data.signedById,
        signature,
        worm: true,
        contentHash: manifestHash,
      },
      select: { id: true, signedAt: true, signature: true },
    });
    // Flip referenced Evidence to WORM too
    try {
      const manifest = JSON.parse(pkg.manifest) as {
        evidence?: string[];
      };
      if (Array.isArray(manifest.evidence) && manifest.evidence.length) {
        await prisma.evidence.updateMany({
          where: { id: { in: manifest.evidence } },
          data: { worm: true },
        });
      }
    } catch {
      // ignore broken manifest
    }
    await prisma.auditRun.update({
      where: { id: pkg.runId },
      data: { status: 'SIGNED' },
    });
    await logActivity({
      action: 'package.seal',
      entityType: 'AuditPackage',
      entityId: pkg.id,
      diff: {
        signedById: v.data.signedById,
        contentHash: manifestHash,
      },
    });
    revalidatePath('/[locale]/reports');
    return ok({
      id: updated.id,
      signedAt: (updated.signedAt ?? now).toISOString(),
      signature: updated.signature ?? signature,
    });
  } catch (err) {
    return handleActionError(err);
  }
}

export async function unsealPackage(
  input: unknown,
): Promise<ServerActionResult<{ id: string; worm: boolean }>> {
  try {
    const v = validate(unsealPackageInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const user = await getCurrentUser();
    const pkg = await prisma.auditPackage.findUnique({
      where: { id: v.data.packageId },
      select: { id: true, worm: true, signedAt: true, runId: true },
    });
    if (!pkg) return fail('not_found', 'Package not found');
    if (!pkg.worm) return fail('conflict', 'Package is not sealed');
    if (pkg.signedAt) {
      return fail(
        'conflict',
        'Package is signed; cannot be unsealed without a new signature workflow',
      );
    }
    const updated = await prisma.auditPackage.update({
      where: { id: pkg.id },
      data: { worm: false, signedAt: null, signedById: null, signature: null },
      select: { id: true, worm: true },
    });
    await logActivity({
      action: 'package.unseal',
      entityType: 'AuditPackage',
      entityId: pkg.id,
      diff: { actor: user.id, reason: v.data.reason },
    });
    revalidatePath('/[locale]/reports');
    return ok(updated);
  } catch (err) {
    return handleActionError(err);
  }
}
