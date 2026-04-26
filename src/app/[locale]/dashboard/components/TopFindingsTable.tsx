'use client';

import { useRouter } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import {
  ClauseChip,
  DataTable,
  SeverityChip,
  StatusBadge,
  type Column,
  type DefectSeverity,
  type StatusBadgeTone,
} from '@/components/ui';

export interface TopFindingRow {
  id: string;
  title: string;
  classification: string;
  severity: string;
  status: string;
  clauseRef: string;
  createdAt: string;
  runId: string;
}

function findingStatusTone(status: string): StatusBadgeTone {
  switch (status) {
    case 'CLOSED':
      return 'success';
    case 'IN_PROGRESS':
      return 'info';
    case 'OPEN':
      return 'warning';
    default:
      return 'neutral';
  }
}

export function TopFindingsTable({
  rows,
  locale: _locale,
}: {
  rows: TopFindingRow[];
  locale: string;
}) {
  const router = useRouter();
  const t = useTranslations('findings.columns');

  const columns: Column<TopFindingRow>[] = [
    {
      id: 'id',
      header: t('id'),
      cell: (r) => <span className="font-mono text-2xs text-fg-muted">{r.id.slice(-8)}</span>,
      mono: true,
      width: '96px',
    },
    {
      id: 'severity',
      header: t('severity'),
      cell: (r) => <SeverityChip severity={r.classification as DefectSeverity} />,
      width: '80px',
    },
    {
      id: 'clauseRef',
      header: 'Clause',
      cell: (r) => <ClauseChip refText={r.clauseRef} />,
      width: '120px',
    },
    {
      id: 'title',
      header: t('title'),
      cell: (r) => <span className="truncate text-fg-primary">{r.title}</span>,
    },
    {
      id: 'status',
      header: t('status'),
      cell: (r) => <StatusBadge tone={findingStatusTone(r.status)} label={r.status} />,
      width: '120px',
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={rows}
      rowKey={(r) => r.id}
      onRowClick={(row) => router.push(`/findings/${row.id}`)}
    />
  );
}
