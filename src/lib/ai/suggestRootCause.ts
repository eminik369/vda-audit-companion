import 'server-only';

import { prisma } from '@/lib/db';
import type { Locale } from '@/lib/enums';

import { mulberry32, hashToInt, simulateDelay } from './shared';

export interface RootCauseHypothesis {
  id: string;
  title: string;
  explanation: string;
  evidenceFor: string[];
  evidenceAgainst: string[];
  likelihoodScore: number;
}

export interface SimilarCase {
  findingId: string;
  title: string;
  similarity: number;
  outcome: string;
}

export interface SuggestRootCauseResult {
  hypotheses: RootCauseHypothesis[];
  similarCases: SimilarCase[];
}

interface SuggestRootCauseInput {
  findingId: string;
  locale: Locale;
}

/**
 * Curated knowledge map keyed by VDA category. Each entry is a short
 * list of canonical root-cause hypotheses we can offer the auditor as
 * *suggestions only* (never auto-accepted — see VDA 6.5 human-in-the-loop
 * note in the project README).
 */
interface HypoTemplate {
  key: string;
  it: { title: string; explanation: string };
  en: { title: string; explanation: string };
  evidenceFor: { it: string[]; en: string[] };
  evidenceAgainst: { it: string[]; en: string[] };
  baseScore: number;
}

const KNOWLEDGE: Record<string, HypoTemplate[]> = {
  DIMENSIONAL: [
    {
      key: 'tool-wear',
      it: {
        title: 'Usura utensile di produzione',
        explanation:
          'Drift dimensionale coerente con utensile oltre il limite di vita, il controllo dimensionale mostra tendenza monodirezionale.',
      },
      en: {
        title: 'Production tool wear',
        explanation:
          'Dimensional drift consistent with a tool past its rated life; SPC shows a unidirectional trend.',
      },
      evidenceFor: {
        it: [
          'Tendenza monodirezionale sugli ultimi 30 pezzi',
          'Frequenza cambio utensile sotto la specifica',
        ],
        en: [
          'Unidirectional trend over last 30 parts',
          'Tool-change frequency below spec',
        ],
      },
      evidenceAgainst: {
        it: ['Utensile sostituito nelle ultime 24h'],
        en: ['Tool was replaced within the last 24h'],
      },
      baseScore: 0.78,
    },
    {
      key: 'fixture',
      it: {
        title: 'Dispositivo di posizionamento usurato',
        explanation:
          'Gioco nel fixture genera offset riproducibile rispetto al riferimento di piano.',
      },
      en: {
        title: 'Worn fixture / locator',
        explanation:
          'Play in the fixture causes a reproducible offset versus the planar datum.',
      },
      evidenceFor: {
        it: ['Offset costante su tutto il lotto'],
        en: ['Constant offset across the full lot'],
      },
      evidenceAgainst: {
        it: ['Altri prodotti sullo stesso banco in tolleranza'],
        en: ['Other products on the same station are in tolerance'],
      },
      baseScore: 0.62,
    },
  ],
  FUNCTIONAL: [
    {
      key: 'calibration',
      it: {
        title: 'Calibrazione strumento di prova non aggiornata',
        explanation:
          'Strumento fuori ciclo di calibrazione, dati di prova potenzialmente non affidabili.',
      },
      en: {
        title: 'Instrument calibration out of cycle',
        explanation:
          'Test instrument past its calibration interval; results may be invalid.',
      },
      evidenceFor: {
        it: ['Certificato di calibrazione scaduto'],
        en: ['Calibration certificate expired'],
      },
      evidenceAgainst: {
        it: ['Ripetibilità entro MSA'],
        en: ['MSA repeatability within limits'],
      },
      baseScore: 0.7,
    },
    {
      key: 'supplier-lot',
      it: {
        title: 'Variabilità del lotto fornitore',
        explanation:
          'Lotto fornitore mostra distribuzione parametrica diversa rispetto agli ultimi 6 lotti.',
      },
      en: {
        title: 'Incoming supplier lot variability',
        explanation:
          'Incoming supplier lot shows a parametric distribution unlike the last 6 lots.',
      },
      evidenceFor: {
        it: ['Cambio codice lotto fornitore', 'Cp del lotto in discesa'],
        en: ['Supplier lot code changed', 'Lot Cp trending down'],
      },
      evidenceAgainst: {
        it: ['Certificato 3.1 conforme'],
        en: ['EN 10204 3.1 certificate passes'],
      },
      baseScore: 0.65,
    },
  ],
  MATERIAL: [
    {
      key: 'material-substitution',
      it: {
        title: 'Sostituzione materiale non autorizzata',
        explanation:
          'Materiale certificato diverge dal piano di controllo sul contenuto di lega.',
      },
      en: {
        title: 'Unauthorised material substitution',
        explanation:
          'Certified material diverges from the control plan on alloy content.',
      },
      evidenceFor: {
        it: ['Certificato materiale incoerente con CP'],
        en: ['Material cert inconsistent with control plan'],
      },
      evidenceAgainst: {
        it: ['Test chimica in linea passa'],
        en: ['In-line chemistry test passes'],
      },
      baseScore: 0.66,
    },
  ],
  PACKAGING: [
    {
      key: 'pkg-humidity',
      it: {
        title: 'Assorbimento umidità imballo',
        explanation:
          'Imballo senza barriera per umidità genera ossidazione superficiale.',
      },
      en: {
        title: 'Packaging humidity ingress',
        explanation:
          'Packaging lacks moisture barrier, driving surface oxidation.',
      },
      evidenceFor: {
        it: ['Segnalazioni multiple in magazzini umidi'],
        en: ['Multiple complaints from humid warehouses'],
      },
      evidenceAgainst: {
        it: ['Imballo conforme specifica cliente'],
        en: ['Packaging meets customer spec'],
      },
      baseScore: 0.55,
    },
  ],
  LABELING: [
    {
      key: 'label-printer',
      it: {
        title: 'Anomalia stampante etichette',
        explanation:
          'Barcode illeggibili riconducibili a cartuccia sotto soglia o errata dpi.',
      },
      en: {
        title: 'Label-printer fault',
        explanation:
          'Unreadable barcodes trace back to a low-toner cartridge or wrong DPI setting.',
      },
      evidenceFor: {
        it: ['Scartate etichette consecutive dello stesso rotolo'],
        en: ['Consecutive rejects on the same label roll'],
      },
      evidenceAgainst: {
        it: ['Scanner è stato pulito nelle ultime 8h'],
        en: ['Scanner lens cleaned within last 8h'],
      },
      baseScore: 0.6,
    },
  ],
  DOCUMENTATION: [
    {
      key: 'control-plan-rev',
      it: {
        title: 'Revisione Control Plan non allineata',
        explanation:
          'Control Plan in uso non è l’ultima revisione pubblicata dal cliente.',
      },
      en: {
        title: 'Control Plan revision mismatch',
        explanation:
          'Control Plan on the floor is not the latest customer-published revision.',
      },
      evidenceFor: {
        it: ['DMS mostra revisione successiva non rilasciata in produzione'],
        en: ['DMS shows a newer revision not deployed on the line'],
      },
      evidenceAgainst: {
        it: ['Revisione in uso firmata dal Quality'],
        en: ['Revision in use is signed by Quality'],
      },
      baseScore: 0.7,
    },
  ],
  SAFETY: [
    {
      key: 'safety-characteristic',
      it: {
        title: 'Caratteristica di sicurezza non catturata nel PFMEA',
        explanation:
          'PFMEA non include la caratteristica recentemente classificata come safety-relevant dal cliente.',
      },
      en: {
        title: 'Safety characteristic missing in PFMEA',
        explanation:
          'PFMEA does not cover a characteristic recently flagged safety-relevant by the customer.',
      },
      evidenceFor: {
        it: ['PFMEA datato rispetto alla matrice caratteristiche cliente'],
        en: ['PFMEA older than the customer characteristic matrix'],
      },
      evidenceAgainst: {
        it: ['Revisione PFMEA in corso (D-FMEA review 2026-Q1)'],
        en: ['PFMEA review currently in progress (D-FMEA review 2026-Q1)'],
      },
      baseScore: 0.82,
    },
  ],
  TRACEABILITY: [
    {
      key: 'trace-gap',
      it: {
        title: 'Rottura catena di tracciabilità lotto→fornitore',
        explanation:
          'MES non ha ricevuto l’associazione lotto semilavorato → lotto materia prima per il turno in esame.',
      },
      en: {
        title: 'Traceability chain lot→supplier broken',
        explanation:
          'MES never received the semi→raw lot association for this shift.',
      },
      evidenceFor: {
        it: ['Grafo di tracciabilità interrotto al nodo fornitore'],
        en: ['Traceability graph breaks at the supplier node'],
      },
      evidenceAgainst: {
        it: ['Log ERP mostra associazione completa'],
        en: ['ERP log shows a complete association'],
      },
      baseScore: 0.72,
    },
  ],
};

export async function suggestRootCause(
  input: SuggestRootCauseInput,
): Promise<SuggestRootCauseResult> {
  await simulateDelay(`rca:${input.findingId}`, 400, 900);

  const finding = await prisma.finding.findUnique({
    where: { id: input.findingId },
    include: {
      checklistItem: { select: { category: true, clauseRef: true } },
      run: { select: { productId: true } },
    },
  });

  if (!finding) {
    return { hypotheses: [], similarCases: [] };
  }

  const category = finding.checklistItem?.category ?? 'FUNCTIONAL';
  const pool = KNOWLEDGE[category] ?? KNOWLEDGE.FUNCTIONAL ?? [];
  const seed = hashToInt(`${input.findingId}:${category}`);
  const rng = mulberry32(seed);

  // Use base scores + deterministic jitter so the order is stable per
  // finding, but distinct across findings.
  const hypotheses: RootCauseHypothesis[] = pool
    .slice(0, 5)
    .map((h) => {
      const jitter = rng() * 0.12 - 0.06;
      const severityBoost =
        finding.classification === 'A'
          ? 0.08
          : finding.classification === 'B'
          ? 0.03
          : 0;
      const score = Math.max(
        0,
        Math.min(1, h.baseScore + jitter + severityBoost),
      );
      return {
        id: `${finding.id}-${h.key}`,
        title: h[input.locale].title,
        explanation: h[input.locale].explanation,
        evidenceFor: h.evidenceFor[input.locale],
        evidenceAgainst: h.evidenceAgainst[input.locale],
        likelihoodScore: Number(score.toFixed(3)),
      };
    })
    .sort((a, b) => b.likelihoodScore - a.likelihoodScore);

  const similar = await prisma.finding.findMany({
    where: {
      NOT: { id: finding.id },
      classification: finding.classification,
      checklistItem: { category },
    },
    take: 3,
    orderBy: { createdAt: 'desc' },
    include: {
      nonconformity: {
        include: { capa: true },
      },
    },
  });

  const similarCases: SimilarCase[] = similar.map((s, idx) => {
    const outcome =
      s.nonconformity?.capa?.status === 'CLOSED'
        ? input.locale === 'it'
          ? 'CAPA chiusa — prevenzione ricorrenza verificata'
          : 'CAPA closed — recurrence prevention verified'
        : s.nonconformity
        ? input.locale === 'it'
          ? 'NC aperta, CAPA in corso'
          : 'NC open, CAPA in progress'
        : input.locale === 'it'
        ? 'Rilievo chiuso senza NC'
        : 'Finding closed without NC';
    return {
      findingId: s.id,
      title: s.title,
      similarity: Number((0.85 - idx * 0.1).toFixed(3)),
      outcome,
    };
  });

  return { hypotheses, similarCases };
}
