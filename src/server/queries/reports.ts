import 'server-only';

import { prisma } from '@/lib/db';

import { safeJsonObject } from './_shared';

export interface AuditPackageRow {
  id: string;
  runId: string;
  version: number;
  worm: boolean;
  signedAt: string | null;
  signerName: string | null;
  contentHash: string;
  createdAt: string;
  productPart: string;
  programName: string;
}

export async function listAuditPackages(): Promise<AuditPackageRow[]> {
  try {
    const rows = await prisma.auditPackage.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        signer: { select: { name: true } },
        run: {
          include: {
            product: { select: { partNumber: true } },
            plan: { include: { program: { select: { name: true } } } },
          },
        },
      },
    });
    return rows.map((r) => ({
      id: r.id,
      runId: r.runId,
      version: r.version,
      worm: r.worm,
      signedAt: r.signedAt?.toISOString() ?? null,
      signerName: r.signer?.name ?? null,
      contentHash: r.contentHash,
      createdAt: r.createdAt.toISOString(),
      productPart: r.run.product.partNumber,
      programName: r.run.plan.program.name,
    }));
  } catch {
    return [];
  }
}

export async function getAuditPackage(id: string) {
  try {
    const pkg = await prisma.auditPackage.findUnique({
      where: { id },
      include: {
        signer: { select: { id: true, name: true } },
        run: {
          include: {
            product: true,
            findings: true,
            plan: { include: { program: true } },
          },
        },
      },
    });
    if (!pkg) return null;
    return {
      id: pkg.id,
      runId: pkg.runId,
      version: pkg.version,
      worm: pkg.worm,
      signedAt: pkg.signedAt?.toISOString() ?? null,
      signer: pkg.signer,
      signature: pkg.signature,
      contentHash: pkg.contentHash,
      exportPath: pkg.exportPath,
      createdAt: pkg.createdAt.toISOString(),
      manifest: safeJsonObject<Record<string, unknown>>(pkg.manifest, {}),
      run: {
        id: pkg.run.id,
        status: pkg.run.status,
        overallResult: pkg.run.overallResult,
        product: {
          id: pkg.run.product.id,
          partNumber: pkg.run.product.partNumber,
          family: pkg.run.product.family,
        },
        program: pkg.run.plan.program,
        findingsCount: pkg.run.findings.length,
      },
    };
  } catch {
    return null;
  }
}
