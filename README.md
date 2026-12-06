# Next.js 14.2.35 compared with Next.js 16.5.0

This repository runs two Next.js App Router applications side by side so you can compare Next.js `14.2.35` and Next.js `16.5.0` against identical routes. Both apps read their topic catalog from [`topics.json`](topics.json).

| Application | Directory | Port | Next.js | React | Minimum Node.js |
| --- | --- | --- | --- | --- | --- |
| Baseline (`next-14` dist-tag) | [`apps/next-14`](apps/next-14) | `3014` | `14.2.35` | `18.3.1` | `18.17.0` |
| Latest stable (`latest` dist-tag, December 2026) | [`apps/next-16`](apps/next-16) | `3016` | `16.5.0` | `19.3.1` | `20.9.0` |

## Repository map

The repository separates runnable code, verification tooling, and documentation into distinct locations.

- [`apps/next-14`](apps/next-14) holds the Next.js `14.2.35` application on port `3014`.
- [`apps/next-16`](apps/next-16) holds the Next.js `16.5.0` application on port `3016`.
- [`topics.json`](topics.json) defines the eight comparison topics, route paths, API endpoints, and version metadata.
- [`scripts/verify.mjs`](scripts/verify.mjs) checks live HTTP responses and behavior across both applications.
- [`docs/changes-matrix.md`](docs/changes-matrix.md) lists every change between `14.2.35` and `16.5.0` in lookup tables.
- [`docs/architecture-and-migration.md`](docs/architecture-and-migration.md) explains why Next.js redesigned caching, request APIs, routing boundaries, and static shells, with before and after code and a migration sequence.
- [`docs/use-cases.md`](docs/use-cases.md) gives decision tables for Cache Components directives, revalidation APIs, `ensureStatic` levels, `after()`, `proxy.ts`, and `next/form`.
- [`docs/gotchas.md`](docs/gotchas.md) catalogs upgrade traps and behavioral surprises with symptoms, causes, and fixes.

## Prerequisites

Install Node.js `20.9.0` or newer and `pnpm` before you run commands in this workspace. Next.js `16.5.0` requires Node.js `>=20.9.0`, TypeScript `>=5.1.0`, and browsers at Chrome `111+`, Edge `111+`, Firefox `111+`, or Safari `16.4+`.

## Quickstart

Run these commands from the repository root to install dependencies, verify both builds, and launch both applications side by side.

1. Install workspace dependencies.

```bash
pnpm install
```

2. Typecheck both applications.

```bash
pnpm typecheck
```

3. Build both applications for production.

```bash
pnpm build
```

You can also build one application at a time with `pnpm build:14` or `pnpm build:16`. To inspect the Next.js `16.5.0` production bundle with the built-in analyzer, run the next command.

```bash
pnpm --filter next-16-demo analyze
```

4. Start both development servers in separate terminals.

```bash
pnpm dev:14
```

```bash
pnpm dev:16
```

Open `http://localhost:3014` for Next.js `14.2.35` and `http://localhost:3016` for Next.js `16.5.0`.

5. Run the automated verification suite against both applications.

```bash
pnpm verify
```

## Runnable example routes

Each row below maps a topic in [`topics.json`](topics.json) to its live route on both ports. Open the same path on `localhost:3014` and `localhost:3016` to observe the behavior difference directly.

| Topic | Route path | Extra route | Version landed | Next.js 14.2.35 behavior | Next.js 16.5.0 behavior |
| --- | --- | --- | --- | --- | --- |
| Async request APIs | `/examples/async-request-apis/demo-item?view=detailed` | None | `15.0`, strict in `16.0` | Synchronous `params`, `searchParams`, `cookies()`, `headers()`, and `draftMode()` | All request APIs return Promises, typed by `PageProps` and `LayoutProps`, inside `<Suspense>` under Cache Components |
| Opt-in caching and Cache Components | `/examples/caching` | `/api/time` | `15.0` to `16.5` | `fetch()` and GET Route Handlers cache by default. Pages use route-level `revalidate` and single-argument `revalidateTag`. | `fetch()` and GET Route Handlers are uncached by default. Cache Components add `'use cache'`, `cacheLife`, `cacheTag`, `updateTag`, `refresh`, and two-argument `revalidateTag`. |
| `proxy.ts` replacing `middleware.ts` | `/examples/proxy-vs-middleware` | `/legacy-redirect` | `16.0` | `middleware.ts` exports `middleware(request)` on the Edge runtime. | `proxy.ts` exports `proxy(request)` strictly on the Node.js runtime. |
| `next/form` and `useActionState` | `/examples/forms` | None | `15.0` | Raw `<form>` reloads the document on GET. Mutations use `useFormState` from `react-dom`. | `<Form>` from `next/form` prefetches client-side GET navigations. Mutations use React 19 `useActionState` from `react`. |
| `after()` and `connection()` | `/examples/after-and-connection` | `/api/after-demo` | `15.0` to `15.1` | Dynamic opt-in uses `unstable_noStore()`. No built-in post-response callback exists. | `connection()` replaces `unstable_noStore()`. `after()` schedules non-blocking work after the response finishes. |
| `unauthorized()` and `forbidden()` | `/examples/auth-interrupts?role=admin` | `/api/auth-check?role=admin` | `15.1` (experimental) | Manual redirects or inline HTTP `200` error views. | `experimental.authInterrupts` renders `unauthorized.tsx` (`401`) and `forbidden.tsx` (`403`) with `noindex` metadata. |
| Static shell enforcement and navigation | `/examples/navigation` | `/examples/navigation/static-guide` | `15.3` to `16.5` | Route-wide `dynamic = 'force-static'`, boolean `prefetch`, and no link pending hook. | `partialPrefetching` with `ensureStatic = 'navigation'`, `<Link prefetch="navigation">`, and `useLinkStatus()`. |
| Config, Turbopack, React Compiler, and tooling | `/examples/tooling` | None | `15.0` to `16.5` | `next.config.mjs`, Webpack default, manual memoization, `next lint`, permissive `next/image` defaults | `next.config.ts`, Turbopack default with `--analyze`, `reactCompiler`, `typedRoutes`, `AGENTS.md`, stricter `next/image`, no `next lint` |

## Documentation index

Read the guide that matches the question you need to answer.

- Need a quick lookup of changed defaults, flags, and removals? Read the [changes matrix reference](docs/changes-matrix.md).
- Need the architectural reasons behind the breaking changes and an ordered upgrade plan? Read the [architecture and migration guide](docs/architecture-and-migration.md).
- Need to choose between `'use cache'` variants, revalidation calls, `ensureStatic` modes, or `proxy.ts`? Read the [use cases guide](docs/use-cases.md).
- Hit a build error, runtime exception, or silent caching bug during an upgrade? Read the [gotchas catalog](docs/gotchas.md).
