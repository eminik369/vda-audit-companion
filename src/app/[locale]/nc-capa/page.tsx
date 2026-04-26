import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { listNcs } from '@/server/queries/nc-capa';
import { SeverityChip } from '@/components/ui/SeverityChip';
import { CountBadge } from '@/components/ui/CountBadge';
import { StencilDivider } from '@/components/ui/StencilDivider';
import { EmptyState } from '@/components/ui/EmptyState';
import { ToolGuide } from '@/components/ui';
import { Wrench } from 'lucide-react';

export const metadata: Metadata = { title: 'NC & CAPA' };

const COLUMNS = ['OPEN', 'IN_CAPA', 'CAPA_VERIFIED', 'CLOSED'] as const;

export default async function NcCapaPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'ncCapa' });
  const ncs = await listNcs({});

  return (
    <section className="flex min-h-full flex-col gap-6 p-6">
      <header>
        <h1 className="font-display text-2xl font-semibold text-fg-primary">{t('title')}</h1>
        <p className="text-sm text-fg-muted">{t('subtitle')}</p>
      </header>

      <ToolGuide
        pageTitle={{ it: 'NC & CAPA · Kanban', en: 'NC & CAPA · Kanban' }}
        whatItDoes={{
          it: 'Board kanban con 4 colonne (OPEN → IN_CAPA → CAPA_VERIFIED → CLOSED). Ogni card è una non conformità con codice, gravità, owner e giorni di apertura.',
          en: 'Kanban board with 4 columns (OPEN → IN_CAPA → CAPA_VERIFIED → CLOSED). Each card is a non-conformance with code, severity, owner, and open days.',
        }}
        inputs={{
          it: [
            'Finding di origine: la NC nasce sempre da un finding (linkToNc).',
            'Owner CAPA: persona responsabile (di solito process engineer o supplier dev).',
            'Severity (ereditata dal finding) e SLA target derivante (es. 30gg per A, 60gg per B).',
            'Reclamo cliente OEM o claim warranty (se la NC nasce da campo non da audit).',
          ],
          en: [
            'Source finding: an NC is always created from a finding (linkToNc).',
            'CAPA owner: the responsible person (usually a process engineer or supplier dev).',
            'Severity (inherited from the finding) and resulting SLA (e.g. 30d for A, 60d for B).',
            'OEM customer complaint or warranty claim (if the NC originates from the field, not from audit).',
          ],
        }}
        buttons={{
          it: [
            'Click su una card NC → apre /nc-capa/{id} con il workflow 8D completo (D1..D8).',
            'Le colonne sono solo display: lo spostamento di stato avviene dalla pagina di dettaglio (StepAction).',
          ],
          en: [
            'Click an NC card → opens /nc-capa/{id} with the full 8D workflow (D1..D8).',
            'Columns are display-only: status moves happen from the detail page (StepAction).',
          ],
        }}
        outputs={{
          it: 'Solo lettura. Le mutazioni passano da actions/nc-capa.ts (createNc, updateNcStatus, addCapaStep, completeCapaStep, verifyEffectiveness, reopenNc).',
          en: 'Read-only. Mutations go through actions/nc-capa.ts (createNc, updateNcStatus, addCapaStep, completeCapaStep, verifyEffectiveness, reopenNc).',
        }}
        toMakeOperational={{
          it: [
            'Drag-and-drop tra colonne (libreria dnd-kit) con chiamata a updateNcStatus.',
            'SLA e alert: card che diventa rossa se openDays > soglia (es. 30 giorni per gravità A).',
            'Sincronizzazione bidirezionale con SAP QM / Oracle Quality per chi ha già un sistema NC enterprise.',
          ],
          en: [
            'Drag-and-drop between columns (dnd-kit) calling updateNcStatus.',
            'SLA + alerts: card turns red if openDays > threshold (e.g. 30d for severity A).',
            'Two-way sync with SAP QM / Oracle Quality for teams with an existing enterprise NC system.',
          ],
        }}
      />

      <StencilDivider label={t('board.title')} />

      {ncs.length === 0 ? (
        <EmptyState
          icon={<Wrench className="h-6 w-6 text-fg-faint" />}
          title={t('empty')}
        />
      ) : (
        <div className="grid grid-cols-4 gap-4">
          {COLUMNS.map((col) => {
            const items = ncs.filter((n) => n.status === col);
            return (
              <div
                key={col}
                className="flex flex-col rounded-lg border border-border bg-bg-surface"
              >
                <header className="flex items-center justify-between border-b border-border-subtle px-3 py-2">
                  <span className="label-caps text-fg-muted">
                    {t(`status.${col.toLowerCase()}`)}
                  </span>
                  <CountBadge value={items.length} />
                </header>
                <div className="flex max-h-[70vh] flex-col gap-2 overflow-y-auto p-2">
                  {items.map((n) => (
                    <Link
                      key={n.id}
                      href={`/nc-capa/${n.id}`}
                      className="block rounded-sm border border-border-subtle bg-bg-elevated p-3 hover:border-accent-muted hover:bg-bg-hover"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs tabular-nums text-fg-muted">
                          {n.ncNumber}
                        </span>
                        <SeverityChip severity={(n.classification || 'C') as 'A' | 'B' | 'C'} />
                      </div>
                      <p className="mt-2 text-xs leading-snug text-fg-primary line-clamp-2">
                        {n.findingTitle}
                      </p>
                      <div className="mt-2 flex items-center justify-between font-mono text-2xs text-fg-subtle">
                        <span>{n.owner}</span>
                        <span>{n.openDays}d</span>
                      </div>
                    </Link>
                  ))}
                  {items.length === 0 && (
                    <div className="py-6 text-center font-mono text-2xs text-fg-faint">∅</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
