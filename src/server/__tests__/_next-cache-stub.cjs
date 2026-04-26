// Smoke-test stub for `next/cache` — exposes no-op helpers so that
// server actions can be imported without pulling in the full Next.js
// runtime (which brings in the React shared subset that blows up
// outside the bundler).
module.exports = {
  revalidatePath: () => undefined,
  revalidateTag: () => undefined,
  unstable_cache: (fn) => fn,
  unstable_noStore: () => undefined,
};
