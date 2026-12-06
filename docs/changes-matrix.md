# Next.js 14.2.35 and 16.5.0 changes matrix

This reference lists every major API change, default flip, configuration rename, and removal between Next.js `14.2.35` (`next-14` dist-tag) and Next.js `16.5.0` (`latest` dist-tag, December 2026). Each row names the version where the change landed and the matching file path in this repository.

## Runtime and tooling

| Area | Next.js `14.2.35` | Next.js `16.5.0` | Version landed | Repo paths |
| --- | --- | --- | --- | --- |
| React version | `react@18.3.1` and `react-dom@18.3.1` | `react@19.3.1` and `react-dom@19.3.1` required for App Router | `15.0` to `16.5` | `apps/next-14/package.json`, `apps/next-16/package.json` |
| Node.js minimum | `>=18.17.0` | `>=20.9.0` | `16.0` | `package.json`, `topics.json` |
| TypeScript minimum | `>=4.5.2` | `>=5.1.0` | `16.0` | `apps/next-16/package.json` |
| Browser targets | Legacy modern baseline | Chrome `111+`, Edge `111+`, Firefox `111+`, Safari `16.4+` | `16.0` | `apps/next-16/app/examples/tooling/page.tsx` |
| Configuration file | `next.config.mjs` or `next.config.js` | Native `next.config.ts` supported directly | `15.0` | `apps/next-14/next.config.mjs`, `apps/next-16/next.config.ts` |
| Default bundler | Webpack for `next dev` and `next build` | Turbopack for `next dev` and `next build`. Top-level `turbopack` config promoted out of `experimental`. | `16.0` | `apps/next-16/next.config.ts`, `apps/next-16/app/examples/tooling/page.tsx` |
| Turbopack disk cache and memory | No Turbopack production disk cache | File-system caching (`16.1`), `82%` to `90%` dev memory reduction (`16.3`), faster cold production builds with disk cache garbage collection (`16.5`) | `16.1` to `16.5` | `apps/next-16/app/examples/tooling/page.tsx` |
| Custom Webpack config behavior | Runs Webpack silently when `webpack` is defined | `next build` fails by default if a custom `webpack` function exists unless you pass `--webpack`, pass `--turbopack`, or migrate to `turbopack` | `16.0` | `apps/next-16/app/examples/tooling/page.tsx` |
| Production bundle analyzer | External `@next/bundle-analyzer` plugin required | Built-in `next build --analyze` command | `16.5` | `apps/next-16/package.json` |
| React Compiler | Experimental opt-in only | Stable top-level `reactCompiler: true` with `babel-plugin-react-compiler` | `16.0` | `apps/next-16/next.config.ts`, `apps/next-16/package.json` |
| Typed routes | `experimental.typedRoutes` | Stable top-level `typedRoutes: true` | `15.5` and `16.0` | `apps/next-16/next.config.ts` |
| Agent documentation and upgrade CLI | Not available | `AGENTS.md` and version-matched `node_modules/next/dist/docs/` (`16.2`), `next upgrade --agent` (`16.4`), `next upgrade --ci` (`16.5`) | `16.2` to `16.5` | `apps/next-16/app/examples/tooling/page.tsx` |
| DevTools MCP server | Not available | Built-in Next.js DevTools MCP | `16.0` | `apps/next-16/app/examples/tooling/page.tsx` |
| Go handlers and image safe mode | Not available | Experimental `route.go`, `proxy.go`, and `experimental.imgOptSafeMode` | `16.5` | `apps/next-16/app/examples/tooling/page.tsx` |

## Request APIs

| API | Next.js `14.2.35` | Next.js `16.5.0` | Version landed | Repo paths |
| --- | --- | --- | --- | --- |
| `params` in pages, layouts, and route handlers | Synchronous object (`params.slug`) | Promise (`const { slug } = await params`). Sync fallback removed in `16.0`. | `15.0`, strict in `16.0` | `apps/next-14/app/examples/async-request-apis/[slug]/page.tsx`, `apps/next-16/app/examples/async-request-apis/[slug]/page.tsx` |
| `searchParams` in pages | Synchronous object (`searchParams.view`) | Promise (`const { view } = await searchParams`). Sync fallback removed in `16.0`. | `15.0`, strict in `16.0` | `apps/next-14/app/examples/async-request-apis/[slug]/page.tsx`, `apps/next-16/app/examples/async-request-apis/[slug]/page.tsx` |
| `cookies()` and `headers()` | Synchronous return value | Returns a Promise (`await cookies()`, `await headers()`). Sync fallback removed in `16.0`. | `15.0`, strict in `16.0` | `apps/next-14/app/examples/async-request-apis/[slug]/page.tsx`, `apps/next-16/app/examples/async-request-apis/[slug]/page.tsx` |
| `draftMode()` | Synchronous return value | Returns a Promise (`await draftMode()`). Sync fallback removed in `16.0`. | `15.0`, strict in `16.0` | `apps/next-14/app/examples/async-request-apis/[slug]/page.tsx`, `apps/next-16/app/examples/async-request-apis/[slug]/page.tsx` |
| Metadata `id` argument (`icon`, `opengraph-image`, `sitemap`) | Synchronous value | Asynchronous Promise parameter | `15.0`, strict in `16.0` | `apps/next-16/app/examples/async-request-apis/[slug]/page.tsx` |
| Route prop type helpers | Manual TypeScript interfaces per route | Global `PageProps<'/route'>` and `LayoutProps<'/route'>` helpers | `15.5` to `16.0` | `apps/next-16/app/examples/async-request-apis/[slug]/page.tsx` |
| Migration codemod | Not needed | `npx @next/codemod@canary next-async-request-api .` | `15.0` | `docs/architecture-and-migration.md` |

## Caching and revalidation

| API or default | Next.js `14.2.35` | Next.js `16.5.0` | Version landed | Repo paths |
| --- | --- | --- | --- | --- |
| `fetch()` default cache policy | Cached by default (`force-cache`) | Uncached by default (`no-store`) | `15.0` | `apps/next-14/app/examples/caching/page.tsx`, `apps/next-16/app/examples/caching/page.tsx` |
| `GET` Route Handler default | Cached statically by default when no dynamic APIs run | Uncached by default | `15.0` | `apps/next-14/app/api/time/route.ts`, `apps/next-16/app/api/time/route.ts` |
| Client Router Cache page segments | Cached on client for 30 seconds (dynamic) or 5 minutes (static) | Uncached by default for page segments | `15.0` | `apps/next-16/app/examples/caching/page.tsx` |
| Cache Components flag | Not available | `cacheComponents: true` (recommended default in `16.4`) | `16.0`, recommended default in `16.4` | `apps/next-16/next.config.ts` |
| `'use cache'` directive | Not available (used `unstable_cache`) | Marks pages, components, or functions as cached in the shared cache | `16.0` | `apps/next-16/app/examples/caching/page.tsx` |
| `'use cache: remote'` directive | Not available | Uses a shared remote cache handler with cross-deployment carryover in `16.5` | `16.0` and `16.5` | `apps/next-16/app/examples/caching/page.tsx` |
| `'use cache: private'` directive | Not available | Per-client browser cache allowed to read `cookies()` and `headers()` | `16.0` | `apps/next-16/app/examples/caching/page.tsx` |
| `cacheLife()` and `cacheTag()` | Route-level `revalidate` export and `fetch` `next.tags` | Declarative lifetime profile and cache tag attachment inside `'use cache'` scopes | `16.0` | `apps/next-16/app/examples/caching/page.tsx` |
| `revalidateTag()` signature | Single argument `revalidateTag(tag)` | Two arguments `revalidateTag(tag, profile)` such as `'max'` or `{ expire: 0 }`. Single-argument form is deprecated. | `16.0` | `apps/next-14/app/examples/caching/page.tsx`, `apps/next-16/app/examples/caching/page.tsx` |
| `updateTag(tag)` | Not available | Server Actions only. Immediately expires and refreshes tagged entries for read-your-own-writes. | `16.0` | `apps/next-16/app/examples/caching/page.tsx` |
| `refresh()` | Not available (clients called `router.refresh()`) | Server Actions only. Reruns uncached dynamic work for the current route without invalidating cached server data. | `16.0` | `apps/next-16/app/examples/caching/page.tsx` |
| Route segment configs (`dynamic`, `revalidate`, `fetchCache`) | Standard way to configure route caching | Replaced under `cacheComponents: true` by `'use cache'`, `cacheLife`, `<Suspense>`, and `ensureStatic` | `16.0` | `apps/next-14/app/examples/caching/page.tsx`, `apps/next-16/app/examples/caching/page.tsx` |

## Routing and network boundary

| Feature | Next.js `14.2.35` | Next.js `16.5.0` | Version landed | Repo paths |
| --- | --- | --- | --- | --- |
| Request interception file | `middleware.ts` exporting `middleware(request)` | `proxy.ts` exporting `proxy(request)` (`middleware.ts` is deprecated) | `16.0` | `apps/next-14/middleware.ts`, `apps/next-16/proxy.ts` |
| Request interception runtime | Edge runtime only | Strictly `nodejs` runtime in `proxy.ts`. Edge runtime is unsupported in `proxy.ts`. | `16.0` | `apps/next-14/middleware.ts`, `apps/next-16/proxy.ts`, `apps/next-16/app/examples/proxy-vs-middleware/page.tsx` |
| URL normalization config flag | `skipMiddlewareUrlNormalize` | `skipProxyUrlNormalize` | `16.0` | `apps/next-16/next.config.ts` |
| Static shell enforcement | Route-wide `export const dynamic = 'force-static'` | `partialPrefetching: true` and `export const ensureStatic = 'shell' \| 'prefetch' \| 'navigation'` fail the build on dynamic leaks | `16.4` | `apps/next-16/next.config.ts`, `apps/next-16/app/examples/navigation/static-guide/page.tsx` |
| `<Link>` prefetch granularity | Boolean `prefetch` (`true`, `false`, or `null`) | `prefetch="navigation" \| "shell" \| "prefetch" \| "auto"` or boolean | `16.5` | `apps/next-14/app/examples/navigation/page.tsx`, `apps/next-16/app/examples/navigation/page.tsx` |
| Per-link pending indicator | No built-in hook | `useLinkStatus()` from `next/link` returns `{ pending }` inside any client descendant | `15.3` | `apps/next-16/app/examples/navigation/page.tsx` |
| Parallel route fallback slots | Missing `default.js` allowed in some layouts | Explicit `default.js` (or `default.tsx`) required for every parallel route slot | `16.0` | `docs/gotchas.md` |

## Server and form APIs

| API | Next.js `14.2.35` | Next.js `16.5.0` | Version landed | Repo paths |
| --- | --- | --- | --- | --- |
| GET search form navigation | Standard HTML `<form>` reloads the full document | `<Form>` from `next/form` prefetches and executes client-side GET navigation while keeping client state | `15.0` | `apps/next-14/app/examples/forms/page.tsx`, `apps/next-16/app/examples/forms/page.tsx` |
| Form action state hook | `useFormState` from `react-dom` plus separate `useFormStatus` for pending state | React 19 `useActionState` from `react` returns `[state, formAction, isPending]` | `15.0` | `apps/next-14/app/examples/forms/page.tsx`, `apps/next-16/app/examples/forms/page.tsx` |
| `useFormStatus` fields | `{ pending }` | Adds `data`, `method`, and `action` alongside `pending` | `15.0` | `apps/next-16/app/examples/forms/page.tsx` |
| Dynamic rendering opt-in | `unstable_noStore()` from `next/cache` | `connection()` from `next/server`. Under `cacheComponents: true`, components calling `connection()` must render inside `<Suspense>`. | `15.0` | `apps/next-14/app/examples/after-and-connection/page.tsx`, `apps/next-16/app/examples/after-and-connection/page.tsx` |
| Static shell exclusion inside cache | Not available | `io()` excludes content from the static shell even inside `'use cache'` | `16.5` | `apps/next-16/app/examples/after-and-connection/page.tsx` |
| Post-response work | No built-in API | `after()` from `next/server` runs best-effort work after the response finishes without blocking or opting a route into dynamic rendering | `15.1` | `apps/next-16/app/examples/after-and-connection/page.tsx`, `apps/next-16/app/api/after-demo/route.ts` |
| Auth render interrupts | Manual `redirect()` or inline HTTP `200` UI | `unauthorized()` (`401`) and `forbidden()` (`403`) behind `experimental.authInterrupts`, paired with `unauthorized.tsx`, `forbidden.tsx`, and `<meta name="robots" content="noindex" />` | `15.1` (experimental) | `apps/next-14/app/examples/auth-interrupts/page.tsx`, `apps/next-16/app/examples/auth-interrupts/page.tsx`, `apps/next-16/app/api/auth-check/route.ts` |

## `next/image` breaking defaults

All default changes in this table landed in Next.js `16.0` and remain active in `16.5.0`.

| Setting or behavior | Next.js `14.2.35` default | Next.js `16.5.0` default | Migration note |
| --- | --- | --- | --- |
| Local images with query strings | Allowed without config | Blocked unless `images.localPatterns` specifies `search` | Add explicit `localPatterns` entries in `next.config.ts` |
| `images.minimumCacheTTL` | `60` seconds | `14400` seconds (4 hours) | Set `minimumCacheTTL` explicitly if upstream images change more frequently |
| `images.imageSizes` | Includes `16` | `16` removed from the default array | Re-add `16` to `imageSizes` if your UI depends on 16-pixel variants |
| `images.qualities` | Any quality integer accepted | Restricted to `[75]` by default. Requests with another `q` return HTTP `400`. | List every quality value you pass to `<Image quality={...}>` |
| Local IP optimization | Allowed | Blocked by default | Set `images.dangerouslyAllowLocalIP: true` only for trusted private networks |
| `images.maximumRedirects` | Unlimited | Capped at `3` | Increase `maximumRedirects` or shorten upstream redirect chains |
| `images.domains` and `next/legacy/image` | Supported | Deprecated | Migrate to `images.remotePatterns` and `next/image` |

## Removals and deprecations

| Removed or deprecated item | Status | Version | Replacement |
| --- | --- | --- | --- |
| `NextRequest.geo` and `NextRequest.ip` | Removed | `15.0` | Hosting provider request headers or platform utilities |
| Sync fallback for `params`, `searchParams`, `cookies()`, `headers()`, `draftMode()` | Removed | `16.0` | `await` every request API |
| `next lint` CLI command | Removed | `16.0` | ESLint CLI with flat config (`eslint.config.mjs`) |
| AMP support | Removed | `16.0` | Standard Next.js pages |
| `serverRuntimeConfig` and `publicRuntimeConfig` | Removed | `16.0` | Environment variables (`process.env` and `NEXT_PUBLIC_*`) |
| `experimental.ppr`, `experimental.dynamicIO`, `experimental.useCache` | Removed | `16.0` | Top-level `cacheComponents: true` |
| Single-argument `revalidateTag(tag)` | Deprecated | `16.0` | Two-argument `revalidateTag(tag, profile)` or `updateTag(tag)` |
| `middleware.ts` file convention | Deprecated | `16.0` | `proxy.ts` on Node.js runtime (stay on `middleware.ts` only if Edge runtime is mandatory) |
| `images.domains` and `next/legacy/image` | Deprecated | `16.0` | `images.remotePatterns` and `next/image` |
