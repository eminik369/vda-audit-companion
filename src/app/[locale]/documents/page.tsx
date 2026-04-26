import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { prisma } from '@/lib/db';
import { listDocuments } from '@/server/queries/documents';
import { KpiCard } from '@/components/ui/KpiCard';
import { ToolGuide } from '@/components/ui';
import { AuditCopilot } from '@/components/domain/AuditCopilot';
import {
  DocumentsTable,
  type DocumentRowView,
} from '@/components/domain/DocumentsTable';

export const metadata: Metadata = {
  title: 'Documents · Audit Copilot',
  description:
    'Document library (Control Plan, CSR, Audit Report) with the Audit Copilot RAG.',
};

interface PageProps {
  params: Promise<{ locale: string }>;
}

const CLAUSE_RE = /(?:iatf\s*\d[\d.]*|vda\s*6\.5(?:\s*§\s*\d[\d.]*)?|iso\s*\d+)/gi;

/**
 * Server component — renders the Documents library table (left pane) and
 * the Audit Copilot RAG chat (right pane) in a 12-column grid. KpiCards
 * sit above the table with total/pending/WORM/AI-coverage metrics.
 *
 * All reads use server queries / direct prisma calls (RSC-safe). The client
 * boundary is scoped to `DocumentsTable` (interactive table+filters) and
 * `AuditCopilot` (chat).
 */
export default async function DocumentsPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations('documents');

  // Fetch a generous page of documents so the demo table feels alive.
  const { items, total } = await listDocuments({}, 1, 100);

  // Approximate KPIs from the DB. Seeded data contains 83 docs; we
  // synthesize the pending/worm/ai-coverage from heuristics on the row
  // distribution so the card values are plausible.
  let pendingReview = 0;
  let wormSealed = 0;
  let aiCovered = 0;
  try {
    const [pending, sealed, withChunks] = await Promise.all([
      prisma.document.count({
        where: { effectiveUntil: null, version: { contains: '0' } },
      }),
      prisma.evidence.count({ where: { worm: true } }),
      prisma.document.count({ where: { chunks: { some: {} } } }),
    ]);
    pendingReview = pending;
    wormSealed = sealed;
    aiCovered = withChunks;
  } catch {
    pendingReview = 0;
    wormSealed = 0;
    aiCovered = 0;
  }

  const coverage = total > 0 ? Math.round((aiCovered / total) * 100) : 0;

  // Pull clause refs / tags once (cheap keyword scrape on the doc's metadata).
  const rows: DocumentRowView[] = await buildRows(items);

  const knownTypes = Array.from(new Set(items.map((i) => i.type))).sort();
  const knownLocales = Array.from(new Set(items.map((i) => i.locale))).sort();

  return (
    <section className="flex min-h-full flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <span className="label-caps-2xs text-fg-subtle">
          {locale === 'it' ? 'Vista' : 'View'} · documents
        </span>
        <h1 className="font-display text-2xl font-semibold text-fg-primary">
          {t('title')}
        </h1>
        <p className="max-w-prose text-sm text-fg-muted">{t('subtitle')}</p>
      </header>

      <ToolGuide
        pageTitle={{ it: 'Documenti & Audit Copilot', en: 'Documents & Audit Copilot' }}
        whatItDoes={{
          it: 'Biblioteca documenti (Control Plan, CSR, Audit Report, FMEA, ecc.) con filtri per tipo/lingua/fornitore. Affianca un Audit Copilot RAG che risponde a domande citando i chunk dei documenti.',
          en: 'Document library (Control Plan, CSR, Audit Report, FMEA, etc.) with filters by type/locale/supplier. Side-by-side with an Audit Copilot RAG that answers questions citing document chunks.',
        }}
        inputs={{
          it: [
            'listDocuments({}, page=1, take=100) — primi 100 doc.',
            '4 KPI: total, pending review, WORM sealed, AI coverage % (chunked / total).',
            'Audit Copilot: query utente in linguaggio naturale; scope opzionale (tipi/documenti specifici).',
          ],
          en: [
            'listDocuments({}, page=1, take=100) — first 100 docs.',
            '4 KPIs: total, pending review, WORM sealed, AI coverage % (chunked / total).',
            'Audit Copilot: natural-language user query; optional scope (specific types/documents).',
          ],
        }}
        buttons={{
          it: [
            'Click riga documento → apre /documents/{id} con tab Content / Versions / Evidence / Coverage.',
            'Filtri tipo/lingua → riapplicano la query lato client.',
            'Audit Copilot "Ask" → docRag(query) ricerca keyword + cita i chunk top-K. Le risposte hanno citazioni cliccabili.',
          ],
          en: [
            'Click a document row → opens /documents/{id} with Content / Versions / Evidence / Coverage tabs.',
            'Type/language filters → re-apply the query client-side.',
            'Audit Copilot "Ask" → docRag(query) does keyword search + cites top-K chunks. Answers have clickable citations.',
          ],
        }}
        outputs={{
          it: 'AiSuggestion con kind=DOC_CITATION per ogni Q&A. Nessuna mutazione documenti dalla lista (l\'editing avviene nella pagina dettaglio).',
          en: 'AiSuggestion with kind=DOC_CITATION for each Q&A. No document mutations from the list (editing happens on the detail page).',
        }}
        toMakeOperational={{
          it: [
            'Storage file reale: oggi salviamo solo metadati. Wire a Vercel Blob (storage S3-compatibile gestito) o AWS S3 / Azure Blob, con presigned URL per download.',
            'Embeddings: sostituire il bag-of-words con embedding reale (OpenAI text-embedding-3-small, voyage-2, o modello locale). Salvare i vettori in PostgreSQL+pgvector / Pinecone / Weaviate.',
            'Pipeline ingest: PDF → estrazione testo (pdf-parse / Unstructured.io) → chunking smart (per heading/clausola) → embedding → salva in vector DB.',
            'LLM per Copilot: pipeline RAG completa con Claude Sonnet 4.6 / GPT-4 via Vercel AI Gateway, prompt con citazioni obbligatorie.',
            'WORM seal reale: hash SHA-256 + timestamp blockchain o servizio TSA (RFC 3161) per audit immutabili.',
          ],
          en: [
            'Real file storage: today only metadata is stored. Wire to Vercel Blob (managed S3-compatible) or AWS S3 / Azure Blob, with presigned URLs for download.',
            'Embeddings: replace bag-of-words with real embeddings (OpenAI text-embedding-3-small, voyage-2, or a local model). Store vectors in PostgreSQL+pgvector / Pinecone / Weaviate.',
            'Ingest pipeline: PDF → text extraction (pdf-parse / Unstructured.io) → smart chunking (by heading/clause) → embedding → vector DB.',
            'Copilot LLM: full RAG pipeline with Claude Sonnet 4.6 / GPT-4 via Vercel AI Gateway, prompt enforcing citations.',
            'Real WORM seal: SHA-256 hash + blockchain timestamping or TSA service (RFC 3161) for immutable audits.',
          ],
        }}
        manualChecklist={[
          { it: 'Storage cloud (Vercel Blob / S3) provisionato e collegato.', en: 'Cloud storage (Vercel Blob / S3) provisioned and wired.' },
          { it: 'Vector DB attivo e popolato con embeddings di tutti i documenti.', en: 'Vector DB live and populated with embeddings of all documents.' },
          { it: 'API key LLM in vault e Vercel AI Gateway configurato.', en: 'LLM API key in vault and Vercel AI Gateway configured.' },
          { it: 'Policy retention documenti definita (es. 10 anni IATF, sigillo WORM dopo audit chiuso).', en: 'Document retention policy defined (e.g. 10 years IATF, WORM seal after audit closure).' },
        ]}
      />

      <div className="grid grid-cols-12 gap-6">
        {/* LEFT — library */}
        <div className="col-span-12 flex flex-col gap-4 xl:col-span-7">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <KpiCard
              label={t('kpi.total')}
              value={total}
              sublabel={locale === 'it' ? 'Biblioteca attiva' : 'Active library'}
            />
            <KpiCard
              label={t('kpi.pendingReview')}
              value={pendingReview}
              sublabel={locale === 'it' ? 'Da approvare' : 'Awaiting sign-off'}
            />
            <KpiCard
              label={t('kpi.wormSealed')}
              value={wormSealed}
              sublabel="WORM"
            />
            <KpiCard
              label={t('kpi.aiCoverage')}
              value={`${coverage}`}
              unit="%"
              accentBar
              sublabel={`${aiCovered}/${total}`}
            />
          </div>

          <div className="surface flex flex-col overflow-hidden rounded-lg border border-border bg-bg-elevated">
            <DocumentsTable
              rows={rows}
              locale={locale === 'en' ? 'en' : 'it'}
              knownTypes={knownTypes}
              knownLocales={knownLocales}
            />
          </div>
        </div>

        {/* RIGHT — Audit Copilot */}
        <div className="col-span-12 xl:col-span-5">
          <AuditCopilot locale={locale === 'en' ? 'en' : 'it'} />
        </div>
      </div>
    </section>
  );
}

async function buildRows(
  items: Awaited<ReturnType<typeof listDocuments>>['items'],
): Promise<DocumentRowView[]> {
  // Sample 1-2 chunks per document to extract clause refs — cheap but
  // gives the table a non-trivial appearance. Runs per request; numbers
  // are bounded by `take: 100` above.
  const chunkPreviews = await prisma.documentChunk.findMany({
    where: { documentId: { in: items.map((i) => i.id) } },
    orderBy: { sequence: 'asc' },
    select: { documentId: true, headingPath: true, text: true },
    take: items.length * 3,
  });
  const byDoc = new Map<string, { headings: string[]; text: string }>();
  for (const c of chunkPreviews) {
    const entry = byDoc.get(c.documentId) ?? { headings: [], text: '' };
    if (c.headingPath) entry.headings.push(c.headingPath);
    entry.text += ` ${c.text.slice(0, 200)}`;
    byDoc.set(c.documentId, entry);
  }

  return items.map((doc) => {
    const ctx = byDoc.get(doc.id);
    const haystack = `${ctx?.headings.join(' ') ?? ''} ${ctx?.text ?? ''} ${
      doc.reference
    } ${doc.title}`;
    const refsSet = new Set<string>();
    const matches = haystack.match(CLAUSE_RE);
    if (matches) {
      for (const m of matches) {
        refsSet.add(m.trim().replace(/\s+/g, ' '));
        if (refsSet.size >= 6) break;
      }
    }
    const tags: string[] = [];
    if (doc.locale) tags.push(doc.locale.toUpperCase());
    if (doc.supplierName) tags.push('supplier');
    return {
      id: doc.id,
      title: doc.title,
      type: doc.type,
      reference: doc.reference,
      version: doc.version,
      locale: doc.locale,
      effectiveFrom: doc.effectiveFrom,
      supplierName: doc.supplierName,
      chunkCount: doc.chunkCount,
      clauseRefs: Array.from(refsSet),
      tags,
    };
  });
}
