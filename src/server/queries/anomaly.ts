import 'server-only';

import { prisma } from '@/lib/db';

export interface LotSpcFilter {
  productId?: string;
  supplierId?: string;
  status?: string;
  from?: Date;
  to?: Date;
}

export interface LotSpcRow {
  id: string;
  lotNumber: string;
  productPart: string;
  productFamily: string;
  supplier: string | null;
  status: string;
  producedAt: string;
  releasedAt: string | null;
  resultsCount: number;
  failureRate: number; // 0..1
  anomalySignals: number;
}

export async function listLotsWithSpc(
  filter: LotSpcFilter = {},
): Promise<LotSpcRow[]> {
  try {
    const lots = await prisma.lot.findMany({
      where: {
        productId: filter.productId,
        supplierId: filter.supplierId,
        status: filter.status,
        producedAt:
          filter.from || filter.to
            ? { gte: filter.from, lte: filter.to }
            : undefined,
      },
      orderBy: { producedAt: 'desc' },
      take: 100,
      include: {
        product: { select: { partNumber: true, family: true } },
        supplier: { select: { name: true } },
        _count: { select: { results: true } },
        results: {
          select: { pass: true, value: true, usl: true, lsl: true },
        },
      },
    });
    return lots.map((lot) => {
      const fails = lot.results.filter((r) => !r.pass).length;
      const near = lot.results.filter(
        (r) => r.value >= r.usl * 0.97 || r.value <= r.lsl * 1.03,
      ).length;
      return {
        id: lot.id,
        lotNumber: lot.lotNumber,
        productPart: lot.product.partNumber,
        productFamily: lot.product.family,
        supplier: lot.supplier?.name ?? null,
        status: lot.status,
        producedAt: lot.producedAt.toISOString(),
        releasedAt: lot.releasedAt?.toISOString() ?? null,
        resultsCount: lot._count.results,
        failureRate:
          lot._count.results > 0
            ? Number((fails / lot._count.results).toFixed(3))
            : 0,
        anomalySignals: fails + Math.round(near / 3),
      };
    });
  } catch {
    return [];
  }
}

export async function getLotTestResults(lotId: string) {
  try {
    const lot = await prisma.lot.findUnique({
      where: { id: lotId },
      include: {
        product: { select: { partNumber: true, family: true } },
        supplier: { select: { name: true } },
        results: { orderBy: { measuredAt: 'asc' } },
      },
    });
    if (!lot) return null;
    return {
      id: lot.id,
      lotNumber: lot.lotNumber,
      status: lot.status,
      producedAt: lot.producedAt.toISOString(),
      releasedAt: lot.releasedAt?.toISOString() ?? null,
      product: lot.product,
      supplier: lot.supplier,
      results: lot.results.map((r) => ({
        id: r.id,
        characteristic: r.characteristic,
        unit: r.unit,
        value: r.value,
        usl: r.usl,
        lsl: r.lsl,
        target: r.target,
        sigma: r.sigma,
        pass: r.pass,
        measuredAt: r.measuredAt.toISOString(),
        instrumentId: r.instrumentId,
        operatorId: r.operatorId,
      })),
    };
  } catch {
    return null;
  }
}
