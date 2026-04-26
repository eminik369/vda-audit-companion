/**
 * Smoke test for the Agent 5 backend surface.
 *
 * Run via:
 *   node src/server/__tests__/run-smoke.cjs
 *
 * That wrapper patches module resolution to stub `server-only` and
 * `next/cache` so we can import server-only files directly from tsx.
 *
 * Goal: confirm every action/query/AI file resolves its imports and
 * read-only queries don't crash on an unseeded DB.
 */

/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-require-imports */

const path = require('path');
const root = path.resolve(__dirname, '..', '..');

// Hand-rolled require list so we stay in CJS semantics and our
// `Module._resolveFilename` monkey-patch keeps working for every
// transitive import.
const actionPaths = [
  'server/actions/audits',
  'server/actions/findings',
  'server/actions/nc-capa',
  'server/actions/documents',
  'server/actions/vision',
  'server/actions/anomaly',
  'server/actions/rca',
  'server/actions/csr',
  'server/actions/packages',
  'server/actions/copilot',
  'server/actions/suppliers',
  'server/actions/admin',
];

const queryPaths = [
  'server/queries/dashboard',
  'server/queries/audits',
  'server/queries/findings',
  'server/queries/nc-capa',
  'server/queries/documents',
  'server/queries/vision',
  'server/queries/anomaly',
  'server/queries/traceability',
  'server/queries/suppliers',
  'server/queries/csr',
  'server/queries/rca',
  'server/queries/reports',
  'server/queries/settings',
];

const aiPaths = [
  'lib/ai/docRag',
  'lib/ai/detectDefects',
  'lib/ai/detectAnomalies',
  'lib/ai/suggestRootCause',
  'lib/ai/gapAnalyzeCSR',
  'lib/ai/generateEvidencePack',
  'lib/ai/classifyNc',
];

const libPaths = ['lib/hash', 'lib/date', 'lib/filters', 'lib/auth'];

async function run() {
  const actions = actionPaths.map((p) =>
    require(path.join(root, `${p}.ts`)) as Record<string, unknown>,
  );
  const queries = queryPaths.map((p) =>
    require(path.join(root, `${p}.ts`)) as Record<string, unknown>,
  );
  const ai = aiPaths.map((p) =>
    require(path.join(root, `${p}.ts`)) as Record<string, unknown>,
  );
  const libs = libPaths.map((p) =>
    require(path.join(root, `${p}.ts`)) as Record<string, unknown>,
  );

  console.log(
    `[smoke] imports ok — actions=${actions.length} queries=${queries.length} ai=${ai.length} libs=${libs.length}`,
  );

  // Read-only sanity checks. All queries swallow DB errors and return
  // safe defaults so this run is valid even before Agent 4 seeds.
  const dashboard = queries[0] as typeof import('../queries/dashboard');
  const kpis = await dashboard.getKpis();
  console.log('[smoke] getKpis', kpis);

  const audits = queries[1] as typeof import('../queries/audits');
  const auditPrograms = await audits.listAuditPrograms();
  console.log('[smoke] listAuditPrograms', auditPrograms.length);

  const findings = queries[2] as typeof import('../queries/findings');
  const findingsList = await findings.listFindings();
  console.log('[smoke] listFindings', findingsList.length);

  const settings = queries[12] as typeof import('../queries/settings');
  const user = await settings.getCurrentUser();
  console.log('[smoke] getCurrentUser', user.email, user.role);

  const hashLib = libs[0] as typeof import('../../lib/hash');
  const hash = hashLib.sha256Hex({ hello: 'world' });
  console.log('[smoke] sha256Hex', hash.slice(0, 12));

  const classifyModule = ai[6] as typeof import('../../lib/ai/classifyNc');
  const classification = await classifyModule.classifyNc({
    title: 'Crack in housing near mounting boss',
    description: 'Safety-relevant crack observed at station 3.',
    locale: 'it',
  });
  console.log('[smoke] classifyNc', classification);

  console.log('[smoke] OK');
}

run().catch((err) => {
  console.error('[smoke] FAIL', err);
  process.exit(1);
});
