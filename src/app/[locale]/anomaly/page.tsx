import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { listLotsWithSpc } from '@/server/queries/anomaly';
import { ToolGuide } from '@/components/ui';
import { AnomalyWorkspace } from './AnomalyWorkspace';

export const metadata: Metadata = { title: 'Anomaly Detection' };

export default async function AnomalyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'anomaly' });
  const rows = await listLotsWithSpc({});

  return (
    <section className="flex min-h-full flex-col gap-6 p-6">
      <header>
        <h1 className="font-display text-2xl font-semibold text-fg-primary">{t('title')}</h1>
        <p className="text-sm text-fg-muted">{t('subtitle')}</p>
      </header>

      <ToolGuide
        pageTitle={{ it: 'Anomalie & SPC (regole reali, dati statici)', en: 'Anomalies & SPC (real rules, static data)' }}
        whatItDoes={{
          it: 'Workspace di rilevazione anomalie SPC su lotti di produzione: lista lotti a sinistra, trend chart con USL/LSL e segnali di anomalia (out-of-limit, drift, cluster) a destra. Le regole SPC sono REALI; quello che è simulato è la fonte dati (oggi DB statico).',
          en: 'SPC anomaly workspace on production lots: lots list on the left, trend chart with USL/LSL and anomaly signals (out-of-limit, drift, cluster) on the right. SPC rules are REAL; what is simulated is the data source (static DB today).',
        }}
        inputs={{
          it: [
            'listLotsWithSpc({}) — lotti con TestResult collegati.',
            'Selezione lotto utente.',
            'Click "Run Anomaly Detection" → seleziona testType (es. dimensione, tenuta).',
          ],
          en: [
            'listLotsWithSpc({}) — lots with linked TestResult rows.',
            'User-selected lot.',
            '"Run Anomaly Detection" click → picks testType (e.g. dimension, leakage).',
          ],
        }}
        buttons={{
          it: [
            'Click su un lotto in lista → mostra grafico SPC e log misure.',
            '"Run Anomaly Detection" → chiama runAnomalyDetection() che applica 3 regole: out-of-limit (USL/LSL), drift (media mobile 5 punti > 0.5σ), cluster (3 fail consecutivi).',
            '"Acknowledge" su un\'anomalia → marca come gestita (acknowledgeAnomaly).',
          ],
          en: [
            'Click a lot → shows the SPC chart and measurement log.',
            '"Run Anomaly Detection" → calls runAnomalyDetection() applying 3 rules: out-of-limit (USL/LSL), drift (5-point MA > 0.5σ), cluster (3 consecutive fails).',
            '"Acknowledge" on an anomaly → marks it handled (acknowledgeAnomaly).',
          ],
        }}
        outputs={{
          it: [
            'AiSuggestion in DB con kind=ANOMALY, payload JSON con array anomalie e score globale.',
            'TestResult flag dei punti anomali per il rendering del chart.',
          ],
          en: [
            'AiSuggestion in DB with kind=ANOMALY, JSON payload of anomalies and global score.',
            'Anomaly flags on TestResult rows for chart rendering.',
          ],
        }}
        toMakeOperational={{
          it: [
            'Sostituire la query Prisma su TestResult con un consumer in tempo reale dal MES (Siemens MindSphere, SAP DMC, Wonderware) via REST/MQTT/OPC-UA.',
            'Aggiungere modelli ML opzionali per anomaly detection multivariata: Isolation Forest, autoencoder, LSTM. Input: serie temporale per parametro. Output: anomaly score 0-1.',
            'Webhook sul MES → API /api/anomaly/ingest → run automatico ad ogni misura, no più click manuale.',
            'Allarme operatore in linea: integrazione con sistemi Andon (luce/buzzer) per anomalie classe A.',
          ],
          en: [
            'Replace the Prisma TestResult query with a real-time consumer from MES (Siemens MindSphere, SAP DMC, Wonderware) via REST/MQTT/OPC-UA.',
            'Add optional ML models for multivariate anomaly detection: Isolation Forest, autoencoder, LSTM. Input: parameter time series. Output: 0-1 anomaly score.',
            'MES webhook → /api/anomaly/ingest API → auto-run on each measurement, no more manual clicks.',
            'In-line operator alerts: integrate with Andon systems (light/buzzer) for class-A anomalies.',
          ],
        }}
        manualChecklist={[
          { it: 'Connessione MES/SCADA configurata e testata su 1 linea pilota.', en: 'MES/SCADA connection configured and tested on 1 pilot line.' },
          { it: 'Soglie USL/LSL allineate con il control plan vigente.', en: 'USL/LSL thresholds aligned with the current control plan.' },
          { it: 'Modello ML (se usato) addestrato su almeno 30 giorni di dati di processo stabile.', en: 'ML model (if used) trained on ≥30 days of stable-process data.' },
        ]}
      />

      <AnomalyWorkspace rows={rows} />
    </section>
  );
}
