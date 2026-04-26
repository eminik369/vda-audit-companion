import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { listVisionInspections, getVisionInspection } from '@/server/queries/vision';
import { ToolGuide } from '@/components/ui';
import { VisionWorkspace } from './VisionWorkspace';

export const metadata: Metadata = { title: 'Vision' };

export default async function VisionPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'vision' });
  const rows = await listVisionInspections({});
  const first = rows[0]?.id ? await getVisionInspection(rows[0].id) : null;

  return (
    <section className="flex min-h-full flex-col gap-6 p-6">
      <header>
        <h1 className="font-display text-2xl font-semibold text-fg-primary">{t('title')}</h1>
        <p className="text-sm text-fg-muted">{t('subtitle')}</p>
      </header>

      <ToolGuide
        pageTitle={{ it: 'Ispezione Visiva (AI simulata)', en: 'Visual Inspection (AI simulated)' }}
        whatItDoes={{
          it: 'Workspace di ispezione visiva: lista miniature ispezioni a sinistra, viewer SVG con bounding box dei difetti rilevati al centro, lista difetti con classe (A/B/C) e confidence a destra. Il rilevamento è SIMULATO: usa un PRNG seeded da hash immagine per generare 0-2 difetti deterministici (così la demo è ripetibile).',
          en: 'Visual inspection workspace: thumbnail list on the left, SVG viewer with detected-defect bounding boxes in the middle, defect list with class (A/B/C) and confidence on the right. Detection is SIMULATED: a hash-seeded PRNG produces 0-2 deterministic defects so the demo is repeatable.',
        }}
        inputs={{
          it: [
            'Lista ispezioni: query listVisionInspections().',
            'Dettaglio ispezione: query getVisionInspection(id) — include imageUrl, lotNumber, defects[] (label, defectClass, confidence, bbox).',
            'Selezione utente: id ispezione cliccato in lista.',
          ],
          en: [
            'Inspection list: listVisionInspections() query.',
            'Inspection detail: getVisionInspection(id) — includes imageUrl, lotNumber, defects[] (label, defectClass, confidence, bbox).',
            'User selection: clicked inspection id.',
          ],
        }}
        buttons={{
          it: [
            'Click su miniatura → carica dettaglio ispezione e rieffettua scan animato (1.2s).',
            '"Run Detection" (in alto a destra) → richiama detectDefects() che attualmente è una simulazione deterministica (PRNG mulberry32 + libreria difetti).',
          ],
          en: [
            'Click a thumbnail → loads inspection detail and replays the animated scan (1.2s).',
            '"Run Detection" (top-right) → calls detectDefects(), currently a deterministic simulation (mulberry32 PRNG + defect library).',
          ],
        }}
        outputs={{
          it: [
            'Riga AiSuggestion in DB con kind=DEFECT_CLASS, confidence, payload JSON dei difetti.',
            'Aggiornamento overallResult dell\'ispezione (PASS/FAIL/REVIEW).',
            'Visualizzazione: bounding box colorate per classe, label, percentuale confidence.',
          ],
          en: [
            'AiSuggestion row in DB with kind=DEFECT_CLASS, confidence, defect payload JSON.',
            'Inspection overallResult updated (PASS/FAIL/REVIEW).',
            'UI: colored bounding boxes per class, label, confidence percentage.',
          ],
        }}
        toMakeOperational={{
          it: [
            'Sostituire detectDefects() con chiamata al modello reale: YOLOv8 / Detectron2 / endpoint AWS Lookout for Vision. Input: blob immagine. Output: JSON con bbox + class.',
            'Pipeline di training: dataset etichettato di difetti (graffi, ammacchi, dimensioni fuori tolleranza), 1k-5k immagini per classe, augmentation, fine-tuning su YOLOv8.',
            'Acquisizione immagini: collegare camera industriale (GigE/USB3 + driver Aravis o software OEM) con trigger PLC/MES sul fine ciclo.',
            'Storage immagini: bucket S3/Azure Blob con retention policy (es. 90gg HD + archiviazione long-term thumbnail).',
            'Edge inference: per latenza <50ms valutare deployment del modello su NVIDIA Jetson / Intel OpenVINO direttamente in linea.',
          ],
          en: [
            'Replace detectDefects() with the real model: YOLOv8 / Detectron2 / AWS Lookout for Vision endpoint. Input: image blob. Output: JSON with bboxes + classes.',
            'Training pipeline: labeled defect dataset (scratches, dents, out-of-tolerance), 1k-5k images per class, augmentation, YOLOv8 fine-tuning.',
            'Image capture: industrial camera (GigE/USB3 with Aravis driver or vendor SDK) triggered by PLC/MES on cycle end.',
            'Image storage: S3/Azure Blob bucket with retention policy (e.g. 90d HD + long-term thumbnail archive).',
            'Edge inference: for <50ms latency, deploy the model on NVIDIA Jetson / Intel OpenVINO directly on the line.',
          ],
        }}
        manualChecklist={[
          { it: 'Telecamera installata, calibrata e collegata al MES/PLC.', en: 'Camera installed, calibrated, and wired to MES/PLC.' },
          { it: 'Dataset etichettato di difetti raccolto (≥500 esempi per classe).', en: 'Labeled defect dataset collected (≥500 samples per class).' },
          { it: 'Modello CV addestrato e validato (mAP > 0.85 sul test set).', en: 'CV model trained and validated (mAP > 0.85 on test set).' },
          { it: 'Endpoint inference deployato (cloud o edge) con SLA <200ms.', en: 'Inference endpoint deployed (cloud or edge) with <200ms SLA.' },
          { it: 'Retraining loop: nuovi falsi positivi/negativi entrano nel dataset.', en: 'Retraining loop: new false positives/negatives feed the dataset.' },
        ]}
      />

      <VisionWorkspace rows={rows} initial={first} />
    </section>
  );
}
