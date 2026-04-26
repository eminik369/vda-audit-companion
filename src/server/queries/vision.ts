import 'server-only';

import { prisma } from '@/lib/db';

export interface VisionFilter {
  productId?: string;
  lotId?: string;
  overallDefectClass?: string;
  reviewed?: boolean;
  from?: Date;
  to?: Date;
}

export interface VisionRow {
  id: string;
  productPart: string;
  lotNumber: string | null;
  station: string;
  overallDefectClass: string | null;
  confidence: number;
  capturedAt: string;
  reviewedAt: string | null;
  humanAgrees: boolean | null;
  defectsCount: number;
}

export async function listVisionInspections(
  filter: VisionFilter = {},
): Promise<VisionRow[]> {
  try {
    const rows = await prisma.visionInspection.findMany({
      where: {
        productId: filter.productId,
        lotId: filter.lotId,
        overallDefectClass:
          filter.overallDefectClass === null
            ? null
            : filter.overallDefectClass,
        reviewedAt:
          filter.reviewed === true
            ? { not: null }
            : filter.reviewed === false
            ? null
            : undefined,
        capturedAt:
          filter.from || filter.to
            ? { gte: filter.from, lte: filter.to }
            : undefined,
      },
      orderBy: { capturedAt: 'desc' },
      take: 100,
      include: {
        product: { select: { partNumber: true } },
        lot: { select: { lotNumber: true } },
        _count: { select: { defects: true } },
      },
    });
    return rows.map((r) => ({
      id: r.id,
      productPart: r.product.partNumber,
      lotNumber: r.lot?.lotNumber ?? null,
      station: r.station,
      overallDefectClass: r.overallDefectClass,
      confidence: r.confidence,
      capturedAt: r.capturedAt.toISOString(),
      reviewedAt: r.reviewedAt?.toISOString() ?? null,
      humanAgrees: r.humanAgrees,
      defectsCount: r._count.defects,
    }));
  } catch {
    return [];
  }
}

export async function getVisionInspection(id: string) {
  try {
    const insp = await prisma.visionInspection.findUnique({
      where: { id },
      include: {
        product: true,
        lot: { select: { id: true, lotNumber: true } },
        defects: { orderBy: { createdAt: 'asc' } },
        reviewer: { select: { id: true, name: true } },
      },
    });
    if (!insp) return null;
    return {
      id: insp.id,
      station: insp.station,
      imagePath: insp.imagePath,
      imageSha256: insp.imageSha256,
      overallDefectClass: insp.overallDefectClass,
      confidence: insp.confidence,
      capturedAt: insp.capturedAt.toISOString(),
      reviewedAt: insp.reviewedAt?.toISOString() ?? null,
      humanAgrees: insp.humanAgrees,
      reviewer: insp.reviewer,
      product: {
        id: insp.product.id,
        partNumber: insp.product.partNumber,
        family: insp.product.family,
      },
      lot: insp.lot
        ? { id: insp.lot.id, lotNumber: insp.lot.lotNumber }
        : null,
      defects: insp.defects.map((d) => ({
        id: d.id,
        label: d.label,
        defectClass: d.defectClass,
        bbox: [d.bboxX, d.bboxY, d.bboxW, d.bboxH] as [
          number,
          number,
          number,
          number,
        ],
        confidence: d.confidence,
      })),
    };
  } catch {
    return null;
  }
}
