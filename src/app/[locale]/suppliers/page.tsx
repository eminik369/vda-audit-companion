import type { Metadata } from 'next';
import { Suspense } from 'react';

import {
  listSuppliers,
  getSupplier,
  type SupplierRow,
} from '@/server/queries/suppliers';
import { ToolGuide } from '@/components/ui';

import { SuppliersClient } from './client';

export const metadata: Metadata = {
  title: 'Suppliers',
  description:
    'TISAX status, risk score and supplier quality dashboard.',
};

interface SuppliersPageProps {
  params: Promise<{ locale: string }>;
}

export default async function SuppliersPage({ params }: SuppliersPageProps) {
  const { locale } = await params;
  const rows = await listSuppliers();

  // KPI calcs (server-side)
  const total = rows.length;
  const compliant = rows.filter(
    (r) => r.tisaxStatus === 'ACTIVE' && !r.expiringSoon,
  ).length;
  const atRisk = rows.filter(
    (r) => r.tisaxStatus === 'NONE' || r.riskScore > 70,
  ).length;
  const tier1 = rows.filter((r) => r.tier === 1).length;

  // Pre-fetch the first-row detail so the drawer can open instantly. The
  // client fetches fresh data via a route-handler when a different row is
  // clicked; this is a cheap warmup to keep interaction snappy.
  const initialDetail =
    rows[0] !== undefined ? await getSupplier(rows[0].id) : null;

  return (
    <>
      <div className="px-6 pt-6">
        <ToolGuide
          pageTitle={{ it: 'Fornitori · TISAX & Risk', en: 'Suppliers · TISAX & Risk' }}
          whatItDoes={{
            it: 'Directory fornitori con stato TISAX, risk score, tier (1/2/3) e quattro KPI: totale, compliant, at-risk, tier-1. Drawer di dettaglio con anagrafica, certificazioni e storico audit.',
            en: 'Supplier directory with TISAX status, risk score, tier (1/2/3) and four KPIs: total, compliant, at-risk, tier-1. Detail drawer with profile, certifications and audit history.',
          }}
          inputs={{
            it: 'listSuppliers() — letture DB. Pre-fetch di getSupplier(rows[0].id) per warmup drawer. KPI calcolati server-side da rows.',
            en: 'listSuppliers() — DB reads. getSupplier(rows[0].id) pre-fetch warms the drawer. KPIs computed server-side from rows.',
          }}
          buttons={{
            it: [
              'Click su riga fornitore → apre drawer con dettaglio (fetch lazy via /api).',
              'Filtri tier/TISAX status → applicati lato client.',
              '"Update TISAX" / "Mark at-risk" → mutazioni in actions/suppliers.ts.',
            ],
            en: [
              'Click a supplier row → opens detail drawer (lazy fetch via /api).',
              'Tier / TISAX status filters → applied client-side.',
              '"Update TISAX" / "Mark at-risk" → mutations in actions/suppliers.ts.',
            ],
          }}
          outputs={{
            it: 'Mutazioni Supplier: tisaxStatus, riskScore, lastAuditAt. Nessuna esportazione automatica al fornitore — il dato resta interno.',
            en: 'Supplier mutations: tisaxStatus, riskScore, lastAuditAt. No automatic outbound to the supplier — data stays internal.',
          }}
          toMakeOperational={{
            it: [
              'Sync con TISAX-portal (ENX Association) via API quando disponibile, o scraping schedulato.',
              'Risk score automatico: combinare numero finding A/B negli ultimi 12 mesi + on-time delivery + claim cliente.',
              'Onboarding fornitore: invito email con questionario (link firmato, expiry 14gg).',
              'Integrazione SAP MM / Ariba per allineare anagrafica fornitori e ordini.',
            ],
            en: [
              'Sync with TISAX-portal (ENX Association) via API when available, or scheduled scraping.',
              'Automatic risk score: combine A/B finding count over last 12 months + on-time delivery + customer claims.',
              'Supplier onboarding: email invite with questionnaire (signed link, 14d expiry).',
              'SAP MM / Ariba integration to align supplier master data and POs.',
            ],
          }}
          manualChecklist={[
            { it: 'Anagrafica fornitore validata da Procurement.', en: 'Supplier master data validated by Procurement.' },
            { it: 'Certificato TISAX caricato e verificato (label AL/AL+/AL+3).', en: 'TISAX certificate uploaded and verified (AL/AL+/AL+3 label).' },
            { it: 'NDA / accordi qualità firmati e archiviati nel DMS.', en: 'NDA / quality agreements signed and archived in DMS.' },
          ]}
        />
      </div>
      <Suspense fallback={<SuppliersSkeleton />}>
        <SuppliersClient
          locale={locale}
          rows={rows}
          kpis={{ total, compliant, atRisk, tier1 }}
          initialDetail={initialDetail}
        />
      </Suspense>
    </>
  );
}

function SuppliersSkeleton() {
  return (
    <section className="flex h-full flex-col gap-6 p-6">
      <div className="h-12 w-64 animate-pulse rounded-sm bg-bg-elevated" />
      <div className="grid grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-lg bg-bg-elevated"
          />
        ))}
      </div>
      <div className="h-96 animate-pulse rounded-sm bg-bg-elevated" />
    </section>
  );
}
