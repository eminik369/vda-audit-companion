import 'server-only';

import { prisma } from '@/lib/db';

import { bowScore, tokenize } from '@/lib/ai/shared';

export interface DocumentFilter {
  type?: string;
  locale?: string;
  supplierId?: string;
  reference?: string;
  effectiveAt?: Date;
}

export interface DocumentRow {
  id: string;
  title: string;
  type: string;
  reference: string;
  version: string;
  locale: string;
  effectiveFrom: string;
  effectiveUntil: string | null;
  supplierName: string | null;
  chunkCount: number;
}

export async function listDocuments(
  filter: DocumentFilter = {},
  page: number = 1,
  limit: number = 25,
): Promise<{ items: DocumentRow[]; total: number }> {
  try {
    const where = {
      type: filter.type,
      locale: filter.locale,
      supplierId: filter.supplierId,
      reference: filter.reference ? { contains: filter.reference } : undefined,
      effectiveFrom: filter.effectiveAt ? { lte: filter.effectiveAt } : undefined,
    };
    const [rows, total] = await Promise.all([
      prisma.document.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { effectiveFrom: 'desc' },
        include: {
          supplier: { select: { name: true } },
          _count: { select: { chunks: true } },
        },
      }),
      prisma.document.count({ where }),
    ]);
    return {
      items: rows.map((r) => ({
        id: r.id,
        title: r.title,
        type: r.type,
        reference: r.reference,
        version: r.version,
        locale: r.locale,
        effectiveFrom: r.effectiveFrom.toISOString(),
        effectiveUntil: r.effectiveUntil?.toISOString() ?? null,
        supplierName: r.supplier?.name ?? null,
        chunkCount: r._count.chunks,
      })),
      total,
    };
  } catch {
    return { items: [], total: 0 };
  }
}

export async function getDocument(id: string) {
  try {
    const doc = await prisma.document.findUnique({
      where: { id },
      include: {
        supplier: true,
        chunks: { orderBy: { sequence: 'asc' } },
        csrLinks: { select: { id: true, csrId: true, title: true } },
        asControlPlanFor: { select: { id: true, partNumber: true } },
      },
    });
    if (!doc) return null;
    return {
      id: doc.id,
      type: doc.type,
      title: doc.title,
      reference: doc.reference,
      version: doc.version,
      effectiveFrom: doc.effectiveFrom.toISOString(),
      effectiveUntil: doc.effectiveUntil?.toISOString() ?? null,
      locale: doc.locale,
      mimeType: doc.mimeType,
      filePath: doc.filePath,
      storageHash: doc.storageHash,
      supplier: doc.supplier
        ? { id: doc.supplier.id, name: doc.supplier.name }
        : null,
      chunks: doc.chunks.map((c) => ({
        id: c.id,
        sequence: c.sequence,
        text: c.text,
        tokens: c.tokens,
        pageFrom: c.pageFrom,
        pageTo: c.pageTo,
        headingPath: c.headingPath,
      })),
      linkedCsrs: doc.csrLinks,
      linkedProducts: doc.asControlPlanFor,
    };
  } catch {
    return null;
  }
}

/**
 * Quick keyword hit search across Document + DocumentChunk. Intentionally
 * simpler than the RAG engine (which lives in `askCopilot`) — this is
 * for the document-list "search" input.
 */
export interface DocumentSearchHit {
  documentId: string;
  chunkId: string | null;
  title: string;
  reference: string;
  snippet: string;
  score: number;
}

export async function searchDocuments(
  query: string,
  limit: number = 20,
): Promise<DocumentSearchHit[]> {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];
  try {
    const chunks = await prisma.documentChunk.findMany({
      where: {
        OR: tokens.map((t) => ({
          text: { contains: t },
        })),
      },
      take: 200,
      include: {
        document: {
          select: { id: true, title: true, reference: true },
        },
      },
    });
    const scored: DocumentSearchHit[] = chunks
      .map(
        (c): DocumentSearchHit => ({
          documentId: c.documentId,
          chunkId: c.id,
          title: c.document.title,
          reference: c.document.reference,
          snippet:
            c.text.length > 240
              ? `${c.text.slice(0, 240).trim()}…`
              : c.text,
          score: bowScore(tokens, c.text),
        }),
      )
      .filter((h) => h.score > 0.2)
      .sort((a, b) => b.score - a.score);

    // fold document-title hits
    const titles = await prisma.document.findMany({
      where: {
        OR: [
          ...tokens.map((t) => ({ title: { contains: t } })),
          ...tokens.map((t) => ({ reference: { contains: t } })),
        ],
      },
      take: 20,
    });
    for (const d of titles) {
      const score = bowScore(tokens, `${d.title} ${d.reference}`);
      if (score > 0.2) {
        scored.push({
          documentId: d.id,
          chunkId: null,
          title: d.title,
          reference: d.reference,
          snippet: d.title,
          score: score + 0.1, // small bonus for title match
        });
      }
    }
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((h) => ({ ...h, score: Number(h.score.toFixed(3)) }));
  } catch {
    return [];
  }
}
