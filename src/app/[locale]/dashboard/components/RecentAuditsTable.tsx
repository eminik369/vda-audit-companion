'use client';

import { useRouter } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { DataTable, StatusBadge, type Column, type StatusBadgeTone } from '@/components/ui';

export interface RecentAuditRow {
  id: string;
  product: string;
  partNumber: string;
  leadAuditor: string;
  status: string;
  overallResult: string | null;
  startedAt: string | null;
  completedAt: string | null;
}

function runStatusTone(status: string): StatusBadgeTone {
  switch (status) {
    case 'REPORTED':
    case 'SIGNED':
      return 'success';
    case 'IN_PROGRESS':
      return 'info';
    case 'CANCELLED':
      return 'danger';
    case 'SCHEDULED':
      return 'warning';
    default:
      return 'neutral';
  }
}

function formatDate(s: string | null): string {
  if (!s) return '—';
  try {
    return s.slice(0, 10);
  } catch {
    return '—';
  }
}

export function RecentAuditsTable({
  rows,
  locale: _locale,
}: {
  rows: RecentAuditRow[];
  locale: string;
}) {
  const router = useRouter();
  const t = useTranslations('audits.columns');

  const columns: Column<RecentAuditRow>[] = [
    {
      id: 'partNumber',
      header: t('id'),
      cell: (r) => <span className="font-mono">{r.partNumber}</span>,
      mono: true,
      width: '140px',
    },
    {
      id: 'product',
      header: t('product'),
      cell: (r) => (
        <div className="flex flex-col">
          <span className="truncate text-fg-primary">{r.product}</span>
          <span className="font-mono text-2xs text-fg-subtle">{r.partNumber}</span>
        </div>
      ),
    },
    {
      id: 'auditor',
      header: t('auditor'),
      cell: (r) => <span className="text-xs text-fg-muted">{r.leadAuditor}</span>,
      width: '160px',
    },
    {
      id: 'startedAt',
      header: t('scheduledFor'),
      cell: (r) => (
        <span className="font-mono tabular-nums text-2xs text-fg-subtle">
          {formatDate(r.startedAt ?? r.completedAt)}
        </span>
      ),
      mono: true,
      width: '120px',
    },
    {
      id: 'status',
      header: t('status'),
      cell: (r) => <StatusBadge tone={runStatusTone(r.status)} label={r.status} />,
      width: '120px',
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={rows}
      rowKey={(r) => r.id}
      onRowClick={(row) => router.push(`/audits/runs/${row.id}`)}
    />
  );
}
