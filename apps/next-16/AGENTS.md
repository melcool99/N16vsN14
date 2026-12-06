# Next.js 16.5.0 Agent Instructions

This application runs on Next.js 16.5.0 with React 19.3.1, `cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true`, `typedRoutes: true`, and `experimental.authInterrupts: true`.

## Reference Bundled Docs First

Next.js 16.2+ ships version-matched documentation inside `node_modules/next/dist/docs/`. Check `node_modules/next/dist/docs/llms.txt` and the matching API pages before writing or changing Next.js APIs instead of relying on training memory.

## Key Local Conventions

- Do not export `dynamic`, `revalidate`, or `fetchCache` on App Router pages while `cacheComponents: true` is enabled.
- Wrap request-time APIs (`params`, `searchParams`, `cookies()`, `headers()`, `connection()`) inside `<Suspense>` boundaries.
- Use `proxy.ts` (Node.js runtime only) instead of `middleware.ts`.
- Call `updateTag()` and `refresh()` only inside `'use server'` Server Actions; pass a profile argument to `revalidateTag(tag, 'max')`.
- Keep `app/examples/navigation/static-guide/page.tsx` strictly static (`export const ensureStatic = 'navigation'`).
