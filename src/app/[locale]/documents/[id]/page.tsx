import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { FileText, Calendar, Hash, Globe } from 'lucide-react';
import { prisma } from '@/lib/db';
import { getDocument } from '@/server/queries/documents';
import { Chip } from '@/components/ui/Chip';
import { ClauseChip } from '@/components/ui/ClauseChip';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { EvidenceCard } from '@/components/ui/EvidenceCard';
import { ToolGuide } from '@/components/ui';
import { DocumentChunkItem } from '@/components/domain/DocumentChunkItem';

export const metadata: Metadata = {
  title: 'Document detail',
};

interface PageProps {
  params: Promise<{ locale: string; id: string }>;
  searchParams?: Promise<{ tab?: string; q?: string }>;
}

const VALID_TABS = ['content', 'versions', 'evidence', 'coverage'] as const;
type TabId = (typeof VALID_TABS)[number];

const CLAUSE_RE = /(?:iatf\s*\d[\d.]*|vda\s*6\.5(?:\s*§\s*\d[\d.]*)?|iso\s*\d+)/gi;

export default async function DocumentDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { locale, id } = await params;
  const sp = (await searchParams) ?? {};
  const tab: TabId = VALID_TABS.includes((sp.tab ?? 'content') as TabId)
    ? ((sp.tab ?? 'content') as TabId)
    : 'content';
  const q = sp.q?.trim() ?? '';

  const t = await getTranslations('documents');
  const tTabs = await getTranslations('documents.tabs');
  const tHeader = await getTranslations('documents.detailHeader');
  const tClauses = await getTranslations('documents.clauseRefs');
  const tViewer = await getTranslations('documents.viewer');

  const doc = await getDocument(id);
  if (!doc) notFound();

  // Related versions — all Documents sharing the same reference prefix.
  const stem = doc.reference.split('@')[0];
  const versionsRaw = await prisma.document.findMany({
    where: {
      OR: [{ reference: stem }, { reference: { startsWith: `${stem}@` } }],
    },
    select: {
      id: true,
      version: true,
      effectiveFrom: true,
      effectiveUntil: true,
    },
    orderBy: { effectiveFrom: 'desc' },
  });

  // Evidence with this document in metadata JSON.
  const allEvidence = await prisma.evidence.findMany({ take: 200 });
  const linked = allEvidence.filter((ev) => {
    try {
      const m = JSON.parse(ev.metadata ?? '{}');
      const ids = Array.isArray(m?.documentIds) ? (m.documentIds as string[]) : [];
      return ids.includes(doc.id);
    } catch {
      return false;
    }
  });

  const clauseCounts = buildClauseCoverage(doc.chunks);
  const filteredChunks = q
    ? doc.chunks.filter((c) =>
        c.text.toLowerCase().includes(q.toLowerCase()),
      )
    : doc.chunks;

  const tokens = q.split(/\s+/).filter((s) => s.length > 1);

  return (
    <section className="flex min-h-full flex-col gap-6 p-6">
      {/* Header */}
      <header className="flex flex-col gap-3 rounded-lg border border-border bg-bg-elevated p-5 tick-corners">
        <div className="flex items-center gap-2">
          <Chip compact variant="accent">
            {doc.type.replace(/_/g, ' ')}
          </Chip>
          <StatusBadge
            tone={doc.effectiveUntil ? 'neutral' : 'success'}
            label={doc.effectiveUntil ? 'SUPERSEDED' : 'ACTIVE'}
          />
        </div>
        <h1 className="font-display text-xl font-semibold text-fg-primary">
          {doc.title}
        </h1>
        <p className="font-mono text-xs text-fg-muted">{doc.reference}</p>

        <div className="mt-2 grid grid-cols-2 gap-3 border-t border-border-subtle pt-3 md:grid-cols-5">
          <MetaCell
            icon={<FileText className="h-3 w-3" />}
            label={tHeader('version')}
            value={doc.version}
          />
          <MetaCell
            icon={<Calendar className="h-3 w-3" />}
            label={tHeader('effectiveFrom')}
            value={doc.effectiveFrom.slice(0, 10)}
          />
          <MetaCell
            icon={<Hash className="h-3 w-3" />}
            label={tHeader('hash')}
            value={`${doc.storageHash.slice(0, 12)}…`}
          />
          <MetaCell
            icon={<Globe className="h-3 w-3" />}
            label={tHeader('locale')}
            value={doc.locale.toUpperCase()}
          />
          <MetaCell
            icon={<FileText className="h-3 w-3" />}
            label={tHeader('supplier')}
            value={doc.supplier?.name ?? '—'}
          />
        </div>
      </header>

      <ToolGuide
        pageTitle={{ it: 'Documento · Dettaglio', en: 'Document · Detail' }}
        whatItDoes={{
          it: 'Vista singolo documento con 4 tab: Content (chunk navigabili e ricerca interna), Versions (storico revisioni), Evidence (oggetti collegati), Coverage (clausole VDA/IATF/ISO citate nel testo).',
          en: 'Single-document view with 4 tabs: Content (navigable chunks + in-doc search), Versions (revision history), Evidence (linked objects), Coverage (VDA/IATF/ISO clauses cited in the text).',
        }}
        inputs={{
          it: [
            'Param URL id; getDocument(id) con chunk preload.',
            'searchParam ?tab=content|versions|evidence|coverage; ?q=query per ricerca interna.',
            'Query Prisma per Evidence collegate via metadata.documentIds.',
          ],
          en: [
            'URL param id; getDocument(id) with chunk preload.',
            'searchParam ?tab=content|versions|evidence|coverage; ?q=query for in-doc search.',
            'Prisma query for Evidence linked via metadata.documentIds.',
          ],
        }}
        buttons={{
          it: [
            'Tab Content/Versions/Evidence/Coverage → cambiano la searchParam ?tab.',
            'Form di ricerca "?q=" filtra i chunk in tab Content (highlight delle parole trovate).',
            'Click su Evidence card → apre dettaglio evidence (drawer / nuova pagina).',
          ],
          en: [
            'Content/Versions/Evidence/Coverage tabs → change the ?tab searchParam.',
            '"?q=" search form filters chunks in the Content tab (matched-word highlight).',
            'Click an Evidence card → opens evidence detail (drawer / new page).',
          ],
        }}
        outputs={{
          it: 'Solo lettura. Le mutazioni (upload, delete, metadata) sono in actions/documents.ts.',
          en: 'Read-only. Mutations (upload, delete, metadata) live in actions/documents.ts.',
        }}
        toMakeOperational={{
          it: [
            'Visualizzatore PDF nativo (react-pdf / iframe con presigned URL Blob).',
            'Diff visuale tra versioni (libreria diff-match-patch o git-style hunk).',
            'Highlight clausola: cliccando una ClauseChip, scroll al chunk + evidenziazione.',
            'Approvazione versione: workflow "Author → Reviewer → Approver" con firma elettronica.',
          ],
          en: [
            'Native PDF viewer (react-pdf / iframe with presigned Blob URL).',
            'Visual diff between versions (diff-match-patch or git-style hunks).',
            'Clause highlight: clicking a ClauseChip scrolls to the chunk + highlights it.',
            'Version approval: "Author → Reviewer → Approver" workflow with electronic signature.',
          ],
        }}
      />

      {/* Tabs */}
      <nav className="flex items-center gap-2 border-b border-border-subtle">
        <TabLink
          href={`/${locale}/documents/${id}?tab=content${q ? `&q=${encodeURIComponent(q)}` : ''}`}
          active={tab === 'content'}
          label={tTabs('content')}
          count={doc.chunks.length}
        />
        <TabLink
          href={`/${locale}/documents/${id}?tab=versions`}
          active={tab === 'versions'}
          label={tTabs('versions')}
          count={versionsRaw.length}
        />
        <TabLink
          href={`/${locale}/documents/${id}?tab=evidence`}
          active={tab === 'evidence'}
          label={tTabs('evidence')}
          count={linked.length}
        />
        <TabLink
          href={`/${locale}/documents/${id}?tab=coverage`}
          active={tab === 'coverage'}
          label={tTabs('clauseCoverage')}
          count={clauseCounts.length}
        />
      </nav>

      {/* Tab panes */}
      {tab === 'content' ? (
        <div className="surface flex flex-col overflow-hidden rounded-lg border border-border bg-bg-elevated">
          <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-2 text-xs text-fg-muted">
            <form method="GET" className="flex items-center gap-2">
              <input type="hidden" name="tab" value="content" />
              <input
                name="q"
                defaultValue={q}
                placeholder={
                  locale === 'it'
                    ? 'Cerca all\'interno del documento…'
                    : 'Search within document…'
                }
                className="h-8 w-72 rounded-sm border border-border bg-bg-sunken px-2 text-xs text-fg-primary placeholder:text-fg-subtle focus:border-accent focus:outline-none"
              />
              {q ? (
                <span className="font-mono text-2xs text-fg-subtle">
                  {filteredChunks.length}/{doc.chunks.length}
                </span>
              ) : null}
            </form>
          </div>
          {filteredChunks.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-fg-muted">
              {tViewer('backlinksEmpty')}
            </div>
          ) : (
            filteredChunks.map((c) => (
              <DocumentChunkItem key={c.id} chunk={c} highlightTokens={tokens} />
            ))
          )}
        </div>
      ) : null}

      {tab === 'versions' ? (
        <div className="surface overflow-hidden rounded-lg border border-border bg-bg-elevated">
          <table className="w-full border-separate border-spacing-0 text-sm">
            <thead>
              <tr className="h-9">
                <th className="label-caps border-b border-border px-3 text-left text-fg-muted">
                  {t('columns.revision')}
                </th>
                <th className="label-caps border-b border-border px-3 text-left text-fg-muted">
                  {tHeader('effectiveFrom')}
                </th>
                <th className="label-caps border-b border-border px-3 text-left text-fg-muted">
                  {t('columns.status')}
                </th>
              </tr>
            </thead>
            <tbody>
              {versionsRaw.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-3 py-6 text-center text-fg-muted">
                    {t('versions.current')}
                  </td>
                </tr>
              ) : (
                versionsRaw.map((v, idx) => {
                  const active = !v.effectiveUntil;
                  return (
                    <tr key={v.id} className="h-9 hover:bg-bg-hover">
                      <td className="border-b border-border-subtle px-3 font-mono text-xs tabular-nums text-fg-primary">
                        {v.version}
                      </td>
                      <td className="border-b border-border-subtle px-3 font-mono text-xs tabular-nums text-fg-primary">
                        {v.effectiveFrom.toISOString().slice(0, 10)}
                        {v.effectiveUntil
                          ? ` → ${v.effectiveUntil.toISOString().slice(0, 10)}`
                          : ''}
                      </td>
                      <td className="border-b border-border-subtle px-3">
                        <StatusBadge
                          tone={active ? 'success' : 'neutral'}
                          label={
                            active
                              ? t('versions.current')
                              : t('versions.superseded')
                          }
                        />
                        {idx === 0 ? (
                          <span className="ml-2 font-mono text-2xs text-fg-subtle">
                            LATEST
                          </span>
                        ) : null}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : null}

      {tab === 'evidence' ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {linked.length === 0 ? (
            <div className="col-span-full rounded-lg border border-border-subtle bg-bg-elevated px-4 py-10 text-center text-xs text-fg-muted">
              {tViewer('backlinksEmpty')}
            </div>
          ) : (
            linked.map((ev) => (
              <EvidenceCard
                key={ev.id}
                kind={(ev.kind as 'IMAGE' | 'PDF' | 'LOG' | 'MEASUREMENT' | 'SIGNATURE' | 'SCREENSHOT')}
                title={ev.label}
                timestamp={ev.capturedAt.toISOString().slice(0, 16).replace('T', ' ')}
                hash={ev.sha256}
              />
            ))
          )}
        </div>
      ) : null}

      {tab === 'coverage' ? (
        <div className="surface overflow-hidden rounded-lg border border-border bg-bg-elevated p-4">
          {clauseCounts.length === 0 ? (
            <p className="py-6 text-center text-xs text-fg-muted">
              {tClauses('empty')}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {clauseCounts.map(({ ref, count }) => (
                <div
                  key={ref}
                  className="flex items-center justify-between rounded-sm border border-border-subtle bg-bg-sunken px-3 py-2"
                >
                  <ClauseChip refText={ref} />
                  <span className="font-mono text-xs tabular-nums text-fg-muted">
                    {count}×
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}

function MetaCell({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="label-caps-2xs flex items-center gap-1 text-fg-subtle">
        {icon}
        {label}
      </span>
      <span className="font-mono text-xs tabular-nums text-fg-primary">
        {value}
      </span>
    </div>
  );
}

function TabLink({
  href,
  active,
  label,
  count,
}: {
  href: string;
  active: boolean;
  label: string;
  count: number;
}) {
  return (
    <a
      href={href}
      className={
        active
          ? 'relative inline-flex h-9 items-center gap-2 border-b-2 border-accent px-3 text-sm font-medium text-accent'
          : 'inline-flex h-9 items-center gap-2 border-b-2 border-transparent px-3 text-sm text-fg-muted hover:text-fg-primary'
      }
    >
      <span>{label}</span>
      <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-sm border border-border-subtle bg-bg-sunken px-1 font-mono text-2xs tabular-nums text-fg-muted">
        {count}
      </span>
    </a>
  );
}

function buildClauseCoverage(
  chunks: Array<{ text: string; headingPath: string | null }>,
): Array<{ ref: string; count: number }> {
  const counts = new Map<string, number>();
  for (const c of chunks) {
    const haystack = `${c.headingPath ?? ''} ${c.text.slice(0, 400)}`;
    const matches = haystack.match(CLAUSE_RE);
    if (!matches) continue;
    for (const m of matches) {
      const key = m.trim().replace(/\s+/g, ' ');
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([ref, count]) => ({ ref, count }))
    .sort((a, b) => b.count - a.count);
}
