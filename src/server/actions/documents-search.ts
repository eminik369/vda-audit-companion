'use server';

import { searchDocuments } from '@/server/queries/documents';

export async function searchDocumentsAction(input: { query: string }) {
  const hits = await searchDocuments(input.query);
  return { ok: true as const, data: hits };
}
