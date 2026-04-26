import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { listAuditPackages } from '@/server/queries/reports';
import { getCurrentUser } from '@/lib/auth';
import { ToolGuide } from '@/components/ui';
import { ReportsView } from './ReportsView';

export const metadata: Metadata = { title: 'Audit Packages' };

export default async function ReportsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'reports' });
  const [packages, currentUser] = await Promise.all([
    listAuditPackages(),
    getCurrentUser(),
  ]);

  return (
    <section className="flex min-h-full flex-col gap-6 p-6">
      <header>
        <h1 className="font-display text-2xl font-semibold text-fg-primary">{t('title')}</h1>
        <p className="text-sm text-fg-muted">{t('subtitle')}</p>
      </header>

      <ToolGuide
        pageTitle={{ it: 'Report & Pacchetti Audit (firma HMAC interna)', en: 'Audit Reports & Packages (internal HMAC signature)' }}
        whatItDoes={{
          it: 'Lista pacchetti audit (Evidence Pack) generati per chiusura run. Ogni pacchetto contiene control plan, evidenze, finding, NC e CAPA collegate. Si possono generare, sigillare (WORM) e firmare. Attualmente la firma è HMAC locale, non PKI legale.',
          en: 'List of audit packages (Evidence Packs) generated when an audit run closes. Each package bundles control plan, evidence, findings, NCs, and linked CAPAs. They can be generated, sealed (WORM), and signed. Today the signature is local HMAC, not legal PKI.',
        }}
        inputs={{
          it: [
            'listAuditPackages() — pacchetti dal DB.',
            'getCurrentUser() — chi sta firmando.',
            'Selezione di un AuditRun esistente per nuova generazione.',
          ],
          en: [
            'listAuditPackages() — packages from DB.',
            'getCurrentUser() — who is signing.',
            'Selection of an existing AuditRun to generate a new package.',
          ],
        }}
        buttons={{
          it: [
            '"Generate Package" → generateAuditPackage(runId): raccoglie automaticamente control plan, finding, evidenze, CAPA. Calcola coverageScore.',
            '"Seal Package" → sealAuditPackage: hash SHA-256 di tutti gli oggetti, marca status=SEALED.',
            '"Sign Package" → signAuditPackage con HMAC + email utente (NON è una firma PKI legale).',
            '"Download ZIP" (oggi placeholder) → dovrebbe scaricare il bundle.',
          ],
          en: [
            '"Generate Package" → generateAuditPackage(runId): auto-collects control plan, findings, evidence, CAPAs. Computes coverageScore.',
            '"Seal Package" → sealAuditPackage: SHA-256 hashes everything, sets status=SEALED.',
            '"Sign Package" → signAuditPackage with HMAC + user email (this is NOT a legal PKI signature).',
            '"Download ZIP" (placeholder today) → should download the bundle.',
          ],
        }}
        outputs={{
          it: 'AuditPackage row con manifest JSON, hash, signature, sealedAt, signedBy. Il file ZIP fisico oggi non viene generato (solo il path).',
          en: 'AuditPackage row with manifest JSON, hash, signature, sealedAt, signedBy. The physical ZIP file is not generated today (path only).',
        }}
        toMakeOperational={{
          it: [
            'Generazione ZIP reale: usare libreria archiver / jszip lato server, includere PDF, immagini, JSON manifest. Upload su Vercel Blob.',
            'Firma digitale legale: integrare AWS KMS, Azure Key Vault, o servizio TSA RFC 3161. Per firma qualificata (eIDAS) usare DocuSign EU / Aruba SignToken.',
            'Export PDF report: usare Puppeteer o react-pdf per generare il PDF dal template HTML.',
            'WORM storage: bucket S3 con object lock (compliance mode) o storage immutabile dedicato.',
            'Distribuzione automatica al cliente OEM via portale fornitori (push API o SFTP).',
          ],
          en: [
            'Real ZIP generation: use archiver / jszip server-side, include PDFs, images, JSON manifest. Upload to Vercel Blob.',
            'Legal digital signature: integrate AWS KMS, Azure Key Vault, or an RFC 3161 TSA service. For qualified eIDAS signatures use DocuSign EU / Aruba SignToken.',
            'PDF report export: use Puppeteer or react-pdf to render PDF from HTML template.',
            'WORM storage: S3 bucket with object lock (compliance mode) or dedicated immutable storage.',
            'Automatic OEM-customer distribution via supplier portal (push API or SFTP).',
          ],
        }}
        manualChecklist={[
          { it: 'Firma digitale qualificata (eIDAS) configurata e testata su pacchetto pilota.', en: 'Qualified eIDAS digital signature configured and tested on a pilot package.' },
          { it: 'Storage WORM/immutabile attivo per i pacchetti SEALED.', en: 'Immutable / WORM storage live for SEALED packages.' },
          { it: 'Procedura di trasmissione al cliente OEM definita (portale / email / SFTP).', en: 'OEM customer transmission flow defined (portal / email / SFTP).' },
          { it: 'Retention 10 anni configurata in archivio (requisito IATF 16949).', en: '10-year retention configured in archive (IATF 16949 requirement).' },
          { it: 'Verbale di chiusura audit firmato dalle parti.', en: 'Audit closure minutes signed by both parties.' },
        ]}
      />

      <ReportsView
        packages={packages as any}
        currentUserId={currentUser.id}
        currentUserEmail={currentUser.email}
      />
    </section>
  );
}
