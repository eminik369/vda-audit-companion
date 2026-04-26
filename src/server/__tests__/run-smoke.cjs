/**
 * CJS wrapper that patches Node's module resolution to stub out
 * Next.js-specific imports (`server-only`, `next/cache`) before
 * delegating to tsx to run the TypeScript smoke test.
 *
 * This lets us validate that every action/query/ai file imports
 * cleanly without running through the Next.js bundler.
 */

/* eslint-disable */
const Module = require('module');
const path = require('path');

const projectRoot = path.resolve(__dirname, '../../..');

const STUBS = {
  'server-only': path.join(
    projectRoot,
    'src/server/__tests__/_server-only-stub.cjs',
  ),
  'next/cache': path.join(
    projectRoot,
    'src/server/__tests__/_next-cache-stub.cjs',
  ),
  'next/navigation': path.join(
    projectRoot,
    'src/server/__tests__/_next-navigation-stub.cjs',
  ),
};

const originalResolve = Module._resolveFilename;
Module._resolveFilename = function patchedResolve(request, parent, ...rest) {
  if (Object.prototype.hasOwnProperty.call(STUBS, request)) {
    return STUBS[request];
  }
  return originalResolve.call(this, request, parent, ...rest);
};

// Register tsx so TypeScript files can load
require('tsx/cjs');

// Finally, load the smoke test. require() keeps CJS semantics so
// the monkey-patched resolver applies to all transitive imports.
require(path.join(projectRoot, 'src/server/__tests__/smoke.ts'));
