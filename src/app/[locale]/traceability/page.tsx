import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getTraceabilityFor } from '@/server/queries/traceability';
import { ToolGuide } from '@/components/ui';
import { TraceabilityView } from './TraceabilityView';

export const metadata: Metadata = { title: 'Traceability' };

export default async function TraceabilityPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'traceability' });
  const graph = await getTraceabilityFor({});

  return (
    <section className="flex min-h-full flex-col gap-6 p-6">
      <header>
        <h1 className="font-display text-2xl font-semibold text-fg-primary">{t('title')}</h1>
        <p className="text-sm text-fg-muted">{t('subtitle')}</p>
      </header>

      <ToolGuide
        pageTitle={{ it: 'Tracciabilità Lotti', en: 'Lot Traceability' }}
        whatItDoes={{
          it: 'Visualizzazione del grafo di tracciabilità: lotto → sub-lotti → componenti → fornitori → audit/test correlati. Permette ricostruzione completa "from raw material to delivery" per richiami, claim, recall.',
          en: 'Traceability graph view: lot → sub-lots → components → suppliers → related audits/tests. Enables full "raw material to delivery" reconstruction for recalls, claims, and warranty cases.',
        }}
        inputs={{
          it: 'getTraceabilityFor({}) — restituisce nodi e archi del grafo dal DB (Lot, Component, Supplier, TestResult, AuditRun).',
          en: 'getTraceabilityFor({}) — returns graph nodes/edges from DB (Lot, Component, Supplier, TestResult, AuditRun).',
        }}
        buttons={{
          it: [
            'Click su un nodo → espande/collassa i figli o apre la pagina dell\'oggetto (lotto, fornitore, audit run).',
            'Filtri per range temporale, fornitore, prodotto.',
          ],
          en: [
            'Click a node → expand/collapse children or open the object page (lot, supplier, audit run).',
            'Filters by date range, supplier, product.',
          ],
        }}
        outputs={{
          it: 'Solo lettura. La tracciabilità si costruisce automaticamente dai legami esistenti nel DB (Lot.componentIds, AuditRun.lotId, ecc.).',
          en: 'Read-only. Traceability is auto-built from existing DB links (Lot.componentIds, AuditRun.lotId, etc.).',
        }}
        toMakeOperational={{
          it: [
            'Ingest dati dal MES/ERP: ogni nuovo lotto deve arrivare con bill-of-materials e batch fornitore.',
            'Lettura barcode/QR/RFID per registrare legami fisici (lettore mobile + API ingest).',
            'Export CSV per audit forense richiamo (formato richiesto da OEM, es. ODETTE per automotive).',
            'Visualizzazione con libreria grafi (react-flow, cytoscape) per supporti di centinaia di nodi.',
          ],
          en: [
            'MES/ERP data ingest: every new lot must arrive with bill-of-materials and supplier batch.',
            'Barcode/QR/RFID scanning to record physical links (mobile scanner + ingest API).',
            'CSV export for forensic recall audits (OEM-required format, e.g. ODETTE for automotive).',
            'Graph visualisation with a real graph library (react-flow, cytoscape) to support hundreds of nodes.',
          ],
        }}
        manualChecklist={[
          { it: 'Etichette barcode/QR su ogni lotto e contenitore.', en: 'Barcode/QR labels on every lot and container.' },
          { it: 'BoM (distinta base) sincronizzata da ERP.', en: 'BoM synced from ERP.' },
          { it: 'Procedura recall testata almeno una volta su un caso pilota.', en: 'Recall procedure dry-run executed at least once on a pilot case.' },
        ]}
      />

      <TraceabilityView graph={graph as any} />
    </section>
  );
}
