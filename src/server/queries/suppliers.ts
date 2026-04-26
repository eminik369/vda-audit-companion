import 'server-only';

import { prisma } from '@/lib/db';

export interface SupplierFilter {
  tier?: number;
  tisaxStatus?: string;
  riskMin?: number;
  riskMax?: number;
  iatfCertified?: boolean;
}

export interface SupplierRow {
  id: string;
  code: string;
  name: string;
  tier: number;
  city: string;
  country: string;
  tisaxStatus: string;
  iatfCertified: boolean;
  iso9001: boolean;
  riskScore: number;
  productsCount: number;
  certsCount: number;
  expiringSoon: boolean;
}

export async function listSuppliers(
  filter: SupplierFilter = {},
): Promise<SupplierRow[]> {
  try {
    const rows = await prisma.supplier.findMany({
      where: {
        tier: filter.tier,
        tisaxStatus: filter.tisaxStatus,
        iatfCertified: filter.iatfCertified,
        riskScore:
          filter.riskMin !== undefined || filter.riskMax !== undefined
            ? { gte: filter.riskMin, lte: filter.riskMax }
            : undefined,
      },
      orderBy: { riskScore: 'desc' },
      take: 200,
      include: {
        _count: {
          select: { products: true, certificates: true },
        },
      },
    });
    const soonThreshold =
      Date.now() + 90 * 24 * 60 * 60 * 1000;
    return rows.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      tier: r.tier,
      city: r.city,
      country: r.country,
      tisaxStatus: r.tisaxStatus,
      iatfCertified: r.iatfCertified,
      iso9001: r.iso9001,
      riskScore: r.riskScore,
      productsCount: r._count.products,
      certsCount: r._count.certificates,
      expiringSoon:
        !!r.tisaxExpiresAt && r.tisaxExpiresAt.getTime() < soonThreshold,
    }));
  } catch {
    return [];
  }
}

export async function getSupplier(id: string) {
  try {
    const supplier = await prisma.supplier.findUnique({
      where: { id },
      include: {
        products: {
          include: {
            product: { select: { id: true, partNumber: true, family: true } },
          },
        },
        certificates: {
          orderBy: { effectiveFrom: 'desc' },
        },
        lots: {
          take: 10,
          orderBy: { producedAt: 'desc' },
          include: { product: { select: { partNumber: true } } },
        },
      },
    });
    if (!supplier) return null;
    return {
      id: supplier.id,
      code: supplier.code,
      name: supplier.name,
      tier: supplier.tier,
      city: supplier.city,
      country: supplier.country,
      tisaxStatus: supplier.tisaxStatus,
      tisaxLabel: supplier.tisaxLabel,
      tisaxExpiresAt: supplier.tisaxExpiresAt?.toISOString() ?? null,
      iatfCertified: supplier.iatfCertified,
      iso9001: supplier.iso9001,
      riskScore: supplier.riskScore,
      riskLastComputedAt:
        supplier.riskLastComputedAt?.toISOString() ?? null,
      products: supplier.products.map((ps) => ({
        id: ps.product.id,
        partNumber: ps.product.partNumber,
        family: ps.product.family,
        role: ps.role,
        sinceDate: ps.sinceDate.toISOString(),
      })),
      certificates: supplier.certificates.map((c) => ({
        id: c.id,
        title: c.title,
        type: c.type,
        reference: c.reference,
        version: c.version,
        effectiveFrom: c.effectiveFrom.toISOString(),
        effectiveUntil: c.effectiveUntil?.toISOString() ?? null,
      })),
      recentLots: supplier.lots.map((l) => ({
        id: l.id,
        lotNumber: l.lotNumber,
        productPart: l.product.partNumber,
        producedAt: l.producedAt.toISOString(),
        status: l.status,
      })),
    };
  } catch {
    return null;
  }
}
