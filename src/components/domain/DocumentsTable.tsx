'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { searchDocumentsAction as searchDocuments } from '@/server/actions/documents-search';
import { Chip } from '@/components/ui/Chip';
import { ClauseChip } from '@/components/ui/ClauseChip';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Select } from '@/components/ui/Select';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { EmptyState } from '@/components/ui/EmptyState';
import { FileText } from 'lucide-react';

export interface DocumentRowView {
  id: string;
  title: string;
  type: string;
  reference: string;
  version: string;
  locale: string;
  effectiveFrom: string;
  supplierName: string | null;
  chunkCount: number;
  /** pre-extracted clause refs (best-effort). */
  clauseRefs: string[];
  /** pre-extracted tags (best-effort). */
  tags: string[];
}

export interface DocumentsTableProps {
  rows: DocumentRowView[];
  locale: 'it' | 'en';
  /** All known types for the filter dropdown. */
  knownTypes: string[];
  /** Preferred types ordered by prevalence. */
  knownLocales: string[];
}

/**
 * Client wrapper for the documents DataTable. Owns the search/filter state
 * and navigates to /<locale>/documents/<id> on row click. Search uses the
 * `searchDocuments` server action to narrow the visible rows client-side
 * by documentId.
 */
export function DocumentsTable({
  rows,
  locale,
  knownTypes,
  knownLocales,
}: DocumentsTableProps) {
  const t = useTranslations('documents');
  const tCommon = useTranslations('common');
  const router = useRouter();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [localeFilter, setLocaleFilter] = useState<string>('');
  const [matchedIds, setMatchedIds] = useState<Set<string> | null>(null);
  const [searching, setSearching] = useState(false);

  // Kick off async search when user types (debounced ~250ms).
  useMemo(() => {
    const q = search.trim();
    if (q.length < 2) {
      setMatchedIds(null);
      return;
    }
    setSearching(true);
    const handle = setTimeout(async () => {
      try {
        const res = await searchDocuments({ query: q });
        if (res.ok) {
          setMatchedIds(new Set(res.data.map((hit) => hit.documentId)));
        }
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => clearTimeout(handle);
  }, [search]);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (typeFilter && r.type !== typeFilter) return false;
      if (localeFilter && r.locale !== localeFilter) return false;
      if (matchedIds && !matchedIds.has(r.id)) return false;
      return true;
    });
  }, [rows, typeFilter, localeFilter, matchedIds]);

  const columns: Column<DocumentRowView>[] = [
    {
      id: 'reference',
      header: 'CODE',
      mono: true,
      width: '128px',
      cell: (r) => <span className="truncate">{r.reference}</span>,
    },
    {
      id: 'title',
      header: t('columns.title'),
      cell: (r) => (
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-fg-primary">{r.title}</span>
          {r.supplierName ? (
            <span className="truncate text-2xs text-fg-subtle">
              {r.supplierName}
            </span>
          ) : null}
        </div>
      ),
    },
    {
      id: 'type',
      header: t('columns.type'),
      width: '120px',
      cell: (r) => <Chip compact>{humanType(r.type)}</Chip>,
    },
    {
      id: 'version',
      header: t('columns.revision'),
      mono: true,
      width: '72px',
      cell: (r) => <span>{r.version}</span>,
    },
    {
      id: 'effectiveFrom',
      header: t('columns.updatedAt'),
      mono: true,
      width: '96px',
      cell: (r) => (
        <span className="tabular-nums">
          {r.effectiveFrom.slice(0, 10)}
        </span>
      ),
    },
    {
      id: 'clauses',
      header: t('columns.clauses'),
      width: '176px',
      cell: (r) => (
        <div className="flex items-center gap-1">
          {r.clauseRefs.slice(0, 3).map((c) => (
            <ClauseChip key={c} refText={c} />
          ))}
          {r.clauseRefs.length > 3 ? (
            <span className="font-mono text-2xs text-fg-subtle">
              +{r.clauseRefs.length - 3}
            </span>
          ) : null}
        </div>
      ),
    },
    {
      id: 'tags',
      header: 'TAG',
      width: '128px',
      cell: (r) => (
        <div className="flex flex-wrap gap-1">
          {r.tags.length > 0 ? (
            r.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="inline-flex h-5 items-center rounded-sm border border-border-subtle bg-bg-sunken px-1.5 font-mono text-2xs text-fg-muted"
              >
                {tag}
              </span>
            ))
          ) : (
            <span className="font-mono text-2xs text-fg-faint">—</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col">
      <TableToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder={t('filters.search')}
        filterSlot={
          <>
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label={t('filters.type')}
            >
              <option value="">{t('filters.type')}</option>
              {knownTypes.map((ty) => (
                <option key={ty} value={ty}>
                  {humanType(ty)}
                </option>
              ))}
            </Select>
            <Select
              value={localeFilter}
              onChange={(e) => setLocaleFilter(e.target.value)}
              aria-label="Locale"
            >
              <option value="">Locale</option>
              {knownLocales.map((l) => (
                <option key={l} value={l}>
                  {l.toUpperCase()}
                </option>
              ))}
            </Select>
          </>
        }
        actionsSlot={
          searching ? (
            <span className="font-mono text-2xs text-fg-subtle">
              {tCommon('loading')}
            </span>
          ) : (
            <span className="font-mono text-2xs text-fg-subtle">
              {filtered.length}/{rows.length}
            </span>
          )
        }
      />
      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(r) => r.id}
        onRowClick={(row) => router.push(`/${locale}/documents/${row.id}`)}
        empty={
          <EmptyState
            compact
            icon={<FileText className="h-4 w-4" />}
            title={t('empty')}
          />
        }
      />
    </div>
  );
}

function humanType(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
