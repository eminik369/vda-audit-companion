// Smoke-test stub for `next/navigation`. Not currently imported by
// the Agent 5 surface, but kept here so transitive Next.js imports in
// shared libraries remain harmless under tsx.
module.exports = {
  redirect: () => undefined,
  notFound: () => undefined,
  usePathname: () => '/',
  useRouter: () => ({ push: () => undefined }),
  useSearchParams: () => new URLSearchParams(),
};
