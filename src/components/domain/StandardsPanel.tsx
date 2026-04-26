/**
 * Regulatory & normative framework panel.
 *
 * Data sources (all publicly available, cited in .claude/research/):
 *  - VDA QMC (Band 6 Teil 5, 3rd Ed. March 2020)
 *  - IATF Global Oversight (IATF 16949:2016, SI 1-26, FAQ cumulative)
 *  - IATF CSR index + OEM supplier portals (FQ Konkret 7E 2025, BMW CSR v4.0,
 *    MB CSR Feb 2022, Stellantis CSR v1 June 2025)
 *  - EUR-Lex CELEX numbers for GDPR, AI Act, NIS2, GSR 2, GPSR
 *  - UNECE WP.29 (R155, R156)
 *  - ISO / SAE (26262:2018, 21434:2021)
 *  - ENX Association / VDA ISA 6.0 (2024-04-01)
 *
 * Each row is tagged with its precise legal or normative reference.
 * UI: dense, mono, industrial — consistent with the rest of the app.
 */

import { ClauseChip } from '@/components/ui/ClauseChip';
import { StatusBadge } from '@/components/ui/StatusBadge';

interface StandardsPanelProps {
  locale?: string;
}

type Row = {
  ref: string;
  title: string;
  celex?: string;
  dateLabel: string;
  iso: string;
  status: 'APPLICABLE' | 'STAGED' | 'TRANSITIONAL';
  category: 'QM' | 'CSR' | 'PRIVACY' | 'AI' | 'CYBER' | 'SAFETY' | 'INFOSEC';
  note?: string;
};

const ROWS: Row[] = [
  // ——— Automotive QM ———
  {
    ref: 'IATF 16949:2016',
    title: 'Quality Management System — Automotive',
    dateLabel: 'In force since 2016-10-01 · SI cumulative Nov 2024',
    iso: '2016-10-01',
    status: 'APPLICABLE',
    category: 'QM',
    note: 'IATF Rules 6th Edition effective 2025-01-01: surveillance cadence fixed at 12 months ±3.',
  },
  {
    ref: 'VDA Band 6 Teil 5',
    title: 'Produktaudit — 3rd revised edition (March 2020)',
    dateLabel: '2020-03 · replaces 2008 edition',
    iso: '2020-03-01',
    status: 'APPLICABLE',
    category: 'QM',
    note: 'End-customer expectation principle; referenced by IATF §9.2.2.4 as a CSR approach.',
  },
  {
    ref: 'ISO 19011:2018',
    title: 'Guidelines for auditing management systems',
    dateLabel: '2018-07',
    iso: '2018-07-01',
    status: 'APPLICABLE',
    category: 'QM',
  },
  {
    ref: 'AIAG-VDA FMEA',
    title: 'Failure Mode and Effects Analysis Handbook — 1st Edition',
    dateLabel: '2019-06 · AP replaces RPN',
    iso: '2019-06-01',
    status: 'APPLICABLE',
    category: 'QM',
  },

  // ——— OEM CSRs ———
  {
    ref: 'VW CSR · March 2022',
    title: 'Volkswagen Group CSR for IATF 16949',
    dateLabel: 'IATF Oversight 2022-03-01',
    iso: '2022-03-01',
    status: 'APPLICABLE',
    category: 'CSR',
    note: 'Applies to VW, Audi, Porsche, Škoda, Seat, Bentley, Lamborghini, Bugatti, MAN TB, Scania VTB.',
  },
  {
    ref: 'Formel Q Konkret 7E',
    title: 'Formel Q Konkret (Quality Management Agreement)',
    dateLabel: '7th Edition 2025',
    iso: '2025-01-01',
    status: 'APPLICABLE',
    category: 'CSR',
    note: 'Chapter 11.4: 12-month product audit per serial product + Control Plan anchoring.',
  },
  {
    ref: 'BMW CSR v4.0',
    title: 'BMW Group CSR for IATF 16949:2016',
    dateLabel: '2021-04',
    iso: '2021-04-01',
    status: 'APPLICABLE',
    category: 'CSR',
  },
  {
    ref: 'MB CSR · Feb 2022',
    title: 'Mercedes-Benz AG CSR for IATF 16949',
    dateLabel: '2022-02',
    iso: '2022-02-01',
    status: 'APPLICABLE',
    category: 'CSR',
  },
  {
    ref: 'Stellantis CSR v1',
    title: 'Stellantis Customer-Specific Requirements',
    dateLabel: 'v1 · 2025-06 (applicable from 2025-07)',
    iso: '2025-07-01',
    status: 'APPLICABLE',
    category: 'CSR',
    note: 'Unifies prior FCA + PSA CSRs.',
  },

  // ——— EU / UNECE / ISO ———
  {
    ref: 'Regulation (EU) 2016/679',
    title: 'GDPR — General Data Protection Regulation',
    celex: '32016R0679',
    dateLabel: 'Applicable 2018-05-25',
    iso: '2018-05-25',
    status: 'APPLICABLE',
    category: 'PRIVACY',
    note: 'Art. 30 records of processing; Art. 32 security of processing.',
  },
  {
    ref: 'Regulation (EU) 2024/1689',
    title: 'EU AI Act',
    celex: '32024R1689',
    dateLabel: 'In force 2024-08-01 · staged application',
    iso: '2024-08-01',
    status: 'STAGED',
    category: 'AI',
    note: 'Prohibitions + AI literacy 2025-02-02 · GPAI 2025-08-02 · general 2026-08-02 · embedded-product HR 2027-08-02.',
  },
  {
    ref: 'Directive (EU) 2022/2555',
    title: 'NIS2 — Network and Information Security',
    celex: '32022L2555',
    dateLabel: 'DE transposition NIS2UmsuCG — in force 2025-12-06',
    iso: '2025-12-06',
    status: 'TRANSITIONAL',
    category: 'CYBER',
    note: 'BGBl I 2025/301 · registration 2026-03-06 · evidence of measures 2028-12.',
  },
  {
    ref: 'Regulation (EU) 2019/2144',
    title: 'EU General Safety Regulation (GSR 2)',
    celex: '32019R2144',
    dateLabel: 'Applicable 2022-07-06',
    iso: '2022-07-06',
    status: 'STAGED',
    category: 'SAFETY',
    note: 'ADAS + cybersecurity + event-data-recorder mandates; phases through 2028-07.',
  },
  {
    ref: 'Regulation (EU) 2023/988',
    title: 'GPSR — General Product Safety Regulation',
    celex: '32023R0988',
    dateLabel: 'Applicable 2024-12-13',
    iso: '2024-12-13',
    status: 'APPLICABLE',
    category: 'SAFETY',
  },
  {
    ref: 'UNECE R155',
    title: 'Cyber Security Management System (CSMS)',
    dateLabel: 'Mandatory all new vehicles 2024-07-01',
    iso: '2024-07-01',
    status: 'APPLICABLE',
    category: 'CYBER',
  },
  {
    ref: 'UNECE R156',
    title: 'Software Update Management System (SUMS)',
    dateLabel: 'Mandatory all new vehicles 2024-07-01',
    iso: '2024-07-01',
    status: 'APPLICABLE',
    category: 'CYBER',
  },
  {
    ref: 'ISO/SAE 21434:2021',
    title: 'Road vehicles — Cybersecurity engineering',
    dateLabel: '2021-08',
    iso: '2021-08-01',
    status: 'APPLICABLE',
    category: 'CYBER',
  },
  {
    ref: 'ISO 26262:2018',
    title: 'Road vehicles — Functional safety',
    dateLabel: '2018-12 · ASIL A-D',
    iso: '2018-12-01',
    status: 'APPLICABLE',
    category: 'SAFETY',
  },

  // ——— InfoSec ———
  {
    ref: 'VDA ISA 6.0',
    title: 'Information Security Assessment (TISAX catalog)',
    dateLabel: 'Mandatory for new orders 2024-04-01',
    iso: '2024-04-01',
    status: 'APPLICABLE',
    category: 'INFOSEC',
    note: '3 Assessment Levels (AL1/AL2/AL3) · 12 labels · 0-5 maturity scale · ENX Association.',
  },
  {
    ref: 'ISO/IEC 27001:2022',
    title: 'Information security management systems',
    dateLabel: '2022-10',
    iso: '2022-10-01',
    status: 'APPLICABLE',
    category: 'INFOSEC',
  },
];

const CAT_LABEL: Record<Row['category'], string> = {
  QM: 'Quality Mgmt',
  CSR: 'OEM CSR',
  PRIVACY: 'Privacy',
  AI: 'AI',
  CYBER: 'Cyber',
  SAFETY: 'Safety',
  INFOSEC: 'InfoSec',
};

const CAT_COLOR: Record<Row['category'], string> = {
  QM: 'text-fg-muted',
  CSR: 'text-accent-muted',
  PRIVACY: 'text-status-info',
  AI: 'text-[hsl(280_70%_70%)]',
  CYBER: 'text-status-danger',
  SAFETY: 'text-status-warning',
  INFOSEC: 'text-status-success',
};

export function StandardsPanel({ locale = 'it' }: StandardsPanelProps = {}) {
  const isEn = locale === 'en';
  const subtitle = isEn
    ? 'Regulatory framework applicable to automotive Product Audit · official sources (IATF, VDA QMC, EUR-Lex, UNECE, ENX)'
    : 'Quadro normativo applicabile al Produktaudit automotive · fonti ufficiali (IATF, VDA QMC, EUR-Lex, UNECE, ENX)';
  const refLabel = isEn ? 'references' : 'riferimenti';
  const footer = isEn ? (
    <>
      Full sources and detailed research are archived in
      {' '}
      <span className="font-mono text-fg-subtle">.claude/research/</span>
      {' '} — vda65.md, iatf16949.md, oem-csrs.md, eu-regs-tisax.md.
    </>
  ) : (
    <>
      Le fonti complete e la ricerca dettagliata sono archiviate in
      {' '}
      <span className="font-mono text-fg-subtle">.claude/research/</span>
      {' '} — vda65.md, iatf16949.md, oem-csrs.md, eu-regs-tisax.md.
    </>
  );
  const grouped = ROWS.reduce<Record<string, Row[]>>((acc, r) => {
    (acc[r.category] ||= []).push(r);
    return acc;
  }, {});
  const order: Row['category'][] = ['QM', 'CSR', 'PRIVACY', 'AI', 'CYBER', 'SAFETY', 'INFOSEC'];

  return (
    <section className="rounded-lg border border-border bg-bg-elevated p-5">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="label-caps text-fg-subtle">
            Standards &amp; Regulatory Framework
          </h2>
          <p className="mt-1 text-xs text-fg-muted">{subtitle}</p>
        </div>
        <span className="font-mono text-2xs text-fg-faint">
          {ROWS.length} {refLabel} · rev. 2026-04
        </span>
      </header>

      <div className="space-y-5">
        {order.filter((c) => grouped[c]).map((cat) => (
          <div key={cat}>
            <div className={`mb-2 font-mono text-2xs uppercase tracking-[0.15em] ${CAT_COLOR[cat]}`}>
              · {CAT_LABEL[cat]} ·
            </div>
            <ul className="space-y-1.5">
              {grouped[cat].map((r) => (
                <li
                  key={r.ref}
                  className="grid grid-cols-[160px_1fr_auto] items-start gap-3 rounded-sm border border-border-subtle bg-bg-sunken p-2"
                >
                  <ClauseChip refText={r.ref} />
                  <div className="min-w-0">
                    <div className="truncate text-xs text-fg-primary">{r.title}</div>
                    <div className="mt-0.5 font-mono text-2xs text-fg-muted">
                      {r.dateLabel}
                      {r.celex && (
                        <>
                          {' · '}
                          <span className="text-fg-subtle">CELEX {r.celex}</span>
                        </>
                      )}
                    </div>
                    {r.note && (
                      <div className="mt-1 text-2xs italic text-fg-subtle">{r.note}</div>
                    )}
                  </div>
                  <StatusBadge
                    tone={
                      r.status === 'APPLICABLE'
                        ? 'success'
                        : r.status === 'TRANSITIONAL'
                          ? 'warning'
                          : 'info'
                    }
                    label={r.status}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <footer className="mt-4 border-t border-border-subtle pt-3 text-2xs text-fg-faint">
        {footer}
      </footer>
    </section>
  );
}
