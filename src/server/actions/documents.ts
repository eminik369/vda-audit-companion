'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { prisma } from '@/lib/db';
import { sha256Hex } from '@/lib/hash';
import {
  cuid,
  documentTypeEnum,
  ingestDocumentInput,
  isoDate,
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

// Metadata-only upload — the demo does NOT support actual uploads, we
// register a pointer + hash so RAG / evidence packs can reference it.
const uploadDocumentInput = z.object({
  type: documentTypeEnum,
  title: shortString,
  reference: shortString,
  version: z.string().min(1).max(32),
  effectiveFrom: isoDate,
  effectiveUntil: isoDate.optional(),
  locale: localeSchema.default('it'),
  mimeType: z.string().max(120).default('application/pdf'),
  supplierId: cuid.optional(),
  filePath: z.string().max(512).optional(),
  storageHash: z.string().length(64).optional(),
});

const updateDocumentVersionInput = z.object({
  id: cuid,
  version: z.string().min(1).max(32),
  effectiveFrom: isoDate.optional(),
  effectiveUntil: isoDate.optional(),
  note: mediumString.optional(),
});

const archiveDocumentInput = z.object({
  id: cuid,
  reason: mediumString.optional(),
});

const linkEvidenceInput = z.object({
  documentId: cuid,
  evidenceIds: z.array(cuid).min(1),
});

export async function uploadDocument(
  input: unknown,
): Promise<ServerActionResult<{ id: string; reference: string }>> {
  try {
    const v = validate(uploadDocumentInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const storageHash =
      v.data.storageHash ??
      sha256Hex({
        title: v.data.title,
        reference: v.data.reference,
        version: v.data.version,
      });
    const doc = await prisma.document.create({
      data: {
        type: v.data.type,
        title: v.data.title,
        reference: v.data.reference,
        version: v.data.version,
        effectiveFrom: v.data.effectiveFrom,
        effectiveUntil: v.data.effectiveUntil,
        locale: v.data.locale,
        mimeType: v.data.mimeType,
        supplierId: v.data.supplierId,
        filePath: v.data.filePath,
        storageHash,
      },
      select: { id: true, reference: true },
    });
    await logActivity({
      action: 'document.upload',
      entityType: 'Document',
      entityId: doc.id,
      diff: { reference: doc.reference, type: v.data.type },
    });
    revalidatePath('/[locale]/documents');
    return ok(doc);
  } catch (err) {
    return handleActionError(err);
  }
}

/**
 * Creates a NEW Document row mirroring the old one with an incremented
 * version. We keep the old row accessible for audit trails — versions
 * are never destructively overwritten.
 */
export async function updateDocumentVersion(
  input: unknown,
): Promise<
  ServerActionResult<{
    id: string;
    newVersionId: string;
    version: string;
  }>
> {
  try {
    const v = validate(updateDocumentVersionInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const existing = await prisma.document.findUnique({
      where: { id: v.data.id },
    });
    if (!existing) return fail('not_found', 'Document not found');

    const newDoc = await prisma.document.create({
      data: {
        type: existing.type,
        title: existing.title,
        reference: `${existing.reference}@${v.data.version}`,
        version: v.data.version,
        effectiveFrom: v.data.effectiveFrom ?? new Date(),
        effectiveUntil: v.data.effectiveUntil,
        locale: existing.locale,
        filePath: existing.filePath,
        storageHash: sha256Hex({
          reference: existing.reference,
          version: v.data.version,
          effectiveFrom:
            v.data.effectiveFrom ?? new Date(),
        }),
        mimeType: existing.mimeType,
        supplierId: existing.supplierId,
      },
      select: { id: true, version: true },
    });

    await prisma.document.update({
      where: { id: existing.id },
      data: {
        effectiveUntil: v.data.effectiveFrom ?? new Date(),
      },
    });

    await logActivity({
      action: 'document.version.update',
      entityType: 'Document',
      entityId: existing.id,
      diff: {
        from: existing.version,
        to: v.data.version,
        newId: newDoc.id,
        note: v.data.note,
      },
    });
    revalidatePath('/[locale]/documents');
    return ok({
      id: existing.id,
      newVersionId: newDoc.id,
      version: newDoc.version,
    });
  } catch (err) {
    return handleActionError(err);
  }
}

export async function archiveDocument(
  input: unknown,
): Promise<ServerActionResult<{ id: string; effectiveUntil: string }>> {
  try {
    const v = validate(archiveDocumentInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const doc = await prisma.document.findUnique({
      where: { id: v.data.id },
      select: { id: true },
    });
    if (!doc) return fail('not_found', 'Document not found');
    const now = new Date();
    await prisma.document.update({
      where: { id: doc.id },
      data: { effectiveUntil: now },
    });
    await logActivity({
      action: 'document.archive',
      entityType: 'Document',
      entityId: doc.id,
      diff: { reason: v.data.reason, archivedAt: now.toISOString() },
    });
    revalidatePath('/[locale]/documents');
    return ok({ id: doc.id, effectiveUntil: now.toISOString() });
  } catch (err) {
    return handleActionError(err);
  }
}

/**
 * Attach one or more Evidence ids to a Document's metadata JSON. Used
 * by the "Linked evidence" tab on document detail pages.
 */
export async function linkEvidence(
  input: unknown,
): Promise<ServerActionResult<{ documentId: string; attached: number }>> {
  try {
    const v = validate(linkEvidenceInput, input);
    if (!v.ok) return { ok: false, error: v.error };

    const existing = await prisma.evidence.findMany({
      where: { id: { in: v.data.evidenceIds } },
      select: { id: true, metadata: true },
    });
    let attached = 0;
    for (const ev of existing) {
      let meta: Record<string, unknown> = {};
      try {
        meta = JSON.parse(ev.metadata ?? '{}');
      } catch {
        meta = {};
      }
      const docs = Array.isArray(meta.documentIds)
        ? (meta.documentIds as string[])
        : [];
      if (!docs.includes(v.data.documentId)) {
        docs.push(v.data.documentId);
      }
      meta.documentIds = docs;
      await prisma.evidence.update({
        where: { id: ev.id },
        data: { metadata: JSON.stringify(meta) },
      });
      attached += 1;
    }
    await logActivity({
      action: 'document.linkEvidence',
      entityType: 'Document',
      entityId: v.data.documentId,
      diff: { evidenceIds: v.data.evidenceIds, attached },
    });
    revalidatePath(`/[locale]/documents/${v.data.documentId}`);
    return ok({ documentId: v.data.documentId, attached });
  } catch (err) {
    return handleActionError(err);
  }
}

// Keep the full Zod ingestion schema reachable for future wiring.
export async function ingestDocument(
  input: unknown,
): Promise<ServerActionResult<{ id: string }>> {
  try {
    const v = validate(ingestDocumentInput, input);
    if (!v.ok) return { ok: false, error: v.error };
    const storageHash = sha256Hex({
      reference: v.data.reference,
      version: v.data.version,
      content: v.data.content,
    });
    const doc = await prisma.document.create({
      data: {
        type: v.data.type,
        title: v.data.title,
        reference: v.data.reference,
        version: v.data.version,
        effectiveFrom: v.data.effectiveFrom,
        effectiveUntil: v.data.effectiveUntil,
        locale: v.data.locale,
        mimeType: v.data.mimeType,
        supplierId: v.data.supplierId,
        filePath: v.data.filePath,
        storageHash,
      },
      select: { id: true },
    });
    // naive chunking — 800 char blocks
    const chunks: string[] = [];
    const text = v.data.content;
    for (let i = 0; i < text.length; i += 800) {
      chunks.push(text.slice(i, i + 800));
    }
    await prisma.documentChunk.createMany({
      data: chunks.map((text, i) => ({
        documentId: doc.id,
        sequence: i,
        text,
        tokens: Math.ceil(text.length / 4),
        embedding: JSON.stringify(embed(text)),
      })),
    });
    await logActivity({
      action: 'document.ingest',
      entityType: 'Document',
      entityId: doc.id,
      diff: { reference: v.data.reference, chunks: chunks.length },
    });
    revalidatePath('/[locale]/documents');
    return ok(doc);
  } catch (err) {
    return handleActionError(err);
  }
}

function embed(text: string): number[] {
  const dim = 16;
  const hash = sha256Hex(text);
  const out: number[] = [];
  for (let i = 0; i < dim; i++) {
    const hex = hash.slice(i * 4, i * 4 + 4);
    out.push(Number.parseInt(hex, 16) / 0xffff);
  }
  return out;
}
