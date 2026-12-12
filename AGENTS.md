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

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
