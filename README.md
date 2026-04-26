# VDA 6.5 Audit Companion · AI Quality Tool

Bilingual (IT / EN) operations console for VDA 6.5 product audits, IATF 16949 non-conformance handling, and shop-floor quality control. Built with Next.js 15 App Router, Prisma + SQLite (demo), Tailwind, and next-intl.

Console operativa bilingue (IT / EN) per audit di prodotto VDA 6.5, gestione non conformità IATF 16949 e controllo qualità in stabilimento.

---

## What's inside · Cosa contiene

- **Dashboard** with KPIs (audit prep time, evidence coverage, recurrence rate, CSR compliance)
- **Audits**: programs, plans, runs with checklist execution
- **Findings** + AI severity classification (simulated, plug-in real LLM in `src/lib/ai/classifyNc.ts`)
- **NC & CAPA** kanban + 8D workflow
- **Documents** library + Audit Copilot RAG (simulated keyword RAG, plug-in embeddings + vector DB)
- **Visual inspection** with simulated defect detection (plug-in YOLO/Detectron2)
- **Anomaly detection** with real SPC rules over seeded test results
- **Root cause assistant** with simulated hypotheses (plug-in LLM)
- **CSR** matrix + heuristic gap analysis (plug-in OEM portal connector)
- **Suppliers** directory with TISAX status
- **Reports** evidence pack generation (HMAC signature; production needs PKI)
- **Traceability** lot graph
- **Settings**: profile, language, integrations status

Every page mounts a bilingual `ToolGuide` panel that explains in IT and EN: how to use the screen, what real-world inputs are needed, what each button does, what the outputs are, and what is needed to make it production-ready.

Su ogni pagina è montato un pannello bilingue `ToolGuide` che spiega in IT e in EN: come si usa la schermata, gli input reali richiesti, cosa fanno i tasti, gli output prodotti e cosa manca per renderla operativa.

---

## Quick start · Avvio rapido

```bash
npm install
npm run setup   # generates prisma client, pushes schema, seeds the demo DB
npm run dev     # starts Next.js on http://localhost:3000
```

Open `http://localhost:3000/it/dashboard` (or `/en/dashboard`).

---

## Tech stack

| Area              | Choice                                |
|-------------------|---------------------------------------|
| Framework         | Next.js 15 App Router                 |
| Language          | TypeScript                            |
| ORM               | Prisma                                |
| Database (demo)   | SQLite (`file:./prisma/dev.db`)       |
| i18n              | next-intl (it · en)                   |
| Styling           | Tailwind CSS, dark-only               |
| AI helpers        | Deterministic simulations (RNG-seeded)|
| Auth (demo)       | Mocked single user                    |

For production:
- replace SQLite with a hosted DB (Vercel Postgres / Neon / Supabase / Turso),
- replace AI simulations with real LLM/Vision endpoints (Vercel AI Gateway recommended),
- wire real file storage (Vercel Blob / S3),
- add PKI signing for audit reports (e.g. AWS KMS, eIDAS QES via Aruba / DocuSign EU).

---

## License · Licenza

Proprietary — internal demo for Massimo Plavsic. Do not redistribute.
