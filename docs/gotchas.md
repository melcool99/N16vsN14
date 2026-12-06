# Next.js 14.2.35 to 16.5.0 upgrade gotchas

This troubleshooting reference catalogs 16 upgrade traps and runtime surprises you hit when moving from Next.js `14.2.35` to Next.js `16.5.0`. Each entry gives the symptom, root cause, fix, and matching file in `apps/next-16` where relevant.

## 1. Synchronous request API access throws in Next.js 16

**Symptom.** Accessing `params.slug`, `searchParams.view`, `cookies().get(...)`, `headers().get(...)`, `draftMode().isEnabled`, or a metadata `id` parameter without `await` throws a runtime error or TypeScript error.

**Why it happens.** Next.js `15.0` made all request APIs return Promises with a temporary synchronous fallback. Next.js `16.0` removed the synchronous fallback completely.

**Fix.** Run `npx @next/codemod@canary next-async-request-api .`, mark affected components `async`, and `await` every request API. Type pages and layouts with `PageProps<'/route'>` and `LayoutProps<'/route'>`.

**Safe pattern.** [`apps/next-16/app/examples/async-request-apis/[slug]/page.tsx`](../apps/next-16/app/examples/async-request-apis/[slug]/page.tsx).

## 2. Dynamic reads outside `<Suspense>` break builds under `cacheComponents: true`

**Symptom.** `next build` fails with an uncached data or blocking route error when a component calls `cookies()`, `headers()`, `searchParams`, `params`, or `connection()`.

**Why it happens.** Under `cacheComponents: true`, Next.js prerenders a static shell for every route. Any request-time read that executes outside a `<Suspense>` boundary blocks static shell generation.

**Fix.** Move the request-time read into a child Server Component and wrap that child in `<Suspense fallback={...}>`.

**Safe pattern.** [`apps/next-16/app/examples/async-request-apis/[slug]/page.tsx`](../apps/next-16/app/examples/async-request-apis/[slug]/page.tsx) and [`apps/next-16/app/examples/after-and-connection/page.tsx`](../apps/next-16/app/examples/after-and-connection/page.tsx).

## 3. Legacy route segment configs conflict with `cacheComponents: true`

**Symptom.** Exporting `dynamic`, `revalidate`, or `fetchCache` from a page or layout fails validation or causes errors after enabling `cacheComponents: true`.

**Why it happens.** Cache Components replaces whole-route caching flags with component-level `'use cache'`, `cacheLife()`, `<Suspense>`, and `ensureStatic`.

**Fix.** Delete `export const dynamic`, `export const revalidate`, and `export const fetchCache`. Put `'use cache'` and `cacheLife()` on the cached unit, wrap dynamic reads in `<Suspense>`, and use `ensureStatic` if you need build-time static enforcement.

**Safe pattern.** [`apps/next-16/app/examples/caching/page.tsx`](../apps/next-16/app/examples/caching/page.tsx).

## 4. `fetch()` and `GET` Route Handlers stop caching silently

**Symptom.** Upstream API traffic increases and `GET` Route Handlers such as `/api/time` return a fresh response on every request after upgrading from `14.2.35`.

**Why it happens.** Next.js `15.0` changed the defaults for `fetch()`, `GET` Route Handlers, and Client Router Cache page segments to uncached.

**Fix.** Add explicit caching where you want shared responses. Use `'use cache'` with `cacheLife()` and `cacheTag()` under Cache Components, or pass `{ cache: 'force-cache' }` to specific `fetch()` calls.

**Safe pattern.** [`apps/next-16/app/api/time/route.ts`](../apps/next-16/app/api/time/route.ts) and [`apps/next-16/app/examples/caching/page.tsx`](../apps/next-16/app/examples/caching/page.tsx).

## 5. Single-argument `revalidateTag(tag)` is deprecated and misses read-your-own-writes

**Symptom.** Existing `revalidateTag('catalog')` calls emit deprecation warnings or leave the acting user looking at stale data right after a form mutation.

**Why it happens.** Next.js `16.0` changed `revalidateTag` to require a second cache life profile argument, such as `'max'` (stale-while-revalidate) or `{ expire: 0 }`. Stale-while-revalidate serves the old entry first while regenerating in the background.

**Fix.** Call `updateTag('catalog')` inside Server Actions when the acting user must see the new value immediately. Call `revalidateTag('catalog', 'max')` for background revalidation in webhooks or Route Handlers, or `revalidateTag('catalog', { expire: 0 })` for immediate expiration outside a Server Action.

**Safe pattern.** [`apps/next-16/app/examples/caching/page.tsx`](../apps/next-16/app/examples/caching/page.tsx).

## 6. Calling `updateTag()` or `refresh()` outside Server Actions fails

**Symptom.** Calling `updateTag()` or `refresh()` inside a Route Handler or during Server Component rendering throws an error.

**Why it happens.** Both `updateTag()` and `refresh()` exist only for Server Actions so Next.js can coordinate immediate mutation updates with the active action response.

**Fix.** Use `revalidateTag(tag, profile)` inside Route Handlers, and keep `updateTag()` and `refresh()` strictly inside `'use server'` functions invoked as Server Actions.

**Safe pattern.** [`apps/next-16/app/examples/caching/page.tsx`](../apps/next-16/app/examples/caching/page.tsx).

## 7. `proxy.ts` does not support the Edge runtime

**Symptom.** Renaming `middleware.ts` to `proxy.ts` and keeping `export const runtime = 'edge'` fails the build.

**Why it happens.** Next.js `16.0` restricts `proxy.ts` to the `nodejs` runtime. Edge execution is unsupported in `proxy.ts`.

**Fix.** Remove `runtime = 'edge'` and run `proxy.ts` on Node.js. If your deployment requires the Edge runtime, keep `middleware.ts` instead of migrating to `proxy.ts`, and update `skipMiddlewareUrlNormalize` to `skipProxyUrlNormalize` only when you adopt `proxy.ts`.

**Safe pattern.** [`apps/next-16/proxy.ts`](../apps/next-16/proxy.ts) and [`apps/next-16/app/examples/proxy-vs-middleware/page.tsx`](../apps/next-16/app/examples/proxy-vs-middleware/page.tsx).

## 8. Custom `webpack` config fails `next build` by default

**Symptom.** Running `next build` exits with a configuration error after upgrading to `16.x` because `next.config` defines a `webpack` function directly or through a third-party plugin.

**Why it happens.** Turbopack became the default bundler for both `next dev` and `next build` in `16.0`. Next.js refuses to silently ignore a custom `webpack` function when building with Turbopack.

**Fix.** Migrate aliases, loaders, and rules to top-level `turbopack` in `next.config.ts`. If you must keep a Webpack plugin temporarily, run `next build --webpack`. If you intentionally want Turbopack to ignore the Webpack hook, pass `next build --turbopack`.

**Safe pattern.** [`apps/next-16/next.config.ts`](../apps/next-16/next.config.ts) and [`apps/next-16/app/examples/tooling/page.tsx`](../apps/next-16/app/examples/tooling/page.tsx).

## 9. Sass `~` tilde imports break under Turbopack

**Symptom.** Stylesheets importing packages with `@import '~some-pkg/styles'` fail to resolve during `next dev` or `next build`.

**Why it happens.** Webpack's Sass loader supported the legacy `~` prefix for `node_modules` resolution. Turbopack does not resolve `~` automatically.

**Fix.** Remove the `~` prefix from imports, or map the prefix explicitly under `turbopack.resolveAlias` in `next.config.ts`.

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	turbopack: {
		resolveAlias: {
			'~*': '*',
		},
	},
};

export default nextConfig;
```

## 10. Calling `cookies()` or `headers()` inside `after()` throws in Server Components

**Symptom.** A Server Component calls `cookies()` or `headers()` inside an `after(async () => { ... })` callback and throws at runtime.

**Why it happens.** Next.js prevents Server Components from reading request headers or cookies inside `after()` so `after()` cannot accidentally turn a cached or static component into a dynamic one. Route Handlers and Server Functions do not have this restriction.

**Fix.** Read the values you need before calling `after()` in a Server Component and capture the plain strings in the closure.

```tsx
import { headers } from 'next/headers';
import { after } from 'next/server';

export async function AuditProbe() {
	const userAgent = (await headers()).get('user-agent') ?? 'unknown';

	after(() => {
		console.log('Recorded request from', userAgent);
	});

	return <p>Audit scheduled.</p>;
}
```

**Safe pattern.** [`apps/next-16/app/examples/after-and-connection/page.tsx`](../apps/next-16/app/examples/after-and-connection/page.tsx) and [`apps/next-16/app/api/after-demo/route.ts`](../apps/next-16/app/api/after-demo/route.ts).

## 11. `unauthorized()` and `forbidden()` cannot run in the root layout

**Symptom.** Calling `unauthorized()` or `forbidden()` inside `app/layout.tsx` fails to render `unauthorized.tsx` or `forbidden.tsx`.

**Why it happens.** Next.js resolves `unauthorized.tsx` and `forbidden.tsx` boundaries inside the segment tree below the root layout. The root layout wraps those boundaries and cannot trigger them.

**Fix.** Enforce authentication and role checks inside nested layouts, pages, Server Components, or Route Handlers instead of the root layout.

**Safe pattern.** [`apps/next-16/app/examples/auth-interrupts/page.tsx`](../apps/next-16/app/examples/auth-interrupts/page.tsx).

## 12. Wrapping `unauthorized()` or `forbidden()` in `try/catch` swallows the interrupt

**Symptom.** Calling `unauthorized()` or `forbidden()` inside a `try/catch` block runs your `catch` fallback instead of rendering `unauthorized.tsx` or `forbidden.tsx`.

**Why it happens.** Next.js implements `unauthorized()` and `forbidden()` by throwing a special internal error. A broad `catch` block intercepts it.

**Fix.** Call `unstable_rethrow(error)` at the top of your `catch` block, or move the auth check outside the `try/catch`.

```tsx
import { forbidden, unstable_rethrow } from 'next/navigation';

async function loadSecretDocument(isAllowed: boolean) {
	try {
		if (!isAllowed) {
			forbidden();
		}
		return 'classified';
	} catch (error) {
		unstable_rethrow(error);
		return 'fallback';
	}
}
```

**Safe pattern.** [`apps/next-16/app/examples/auth-interrupts/page.tsx`](../apps/next-16/app/examples/auth-interrupts/page.tsx).

## 13. Auth interrupts inside `<Suspense>` return HTTP `200` after streaming begins

**Symptom.** An unauthenticated or unauthorized visitor sees `unauthorized.tsx` or `forbidden.tsx` with `<meta name="robots" content="noindex" />`, yet the HTTP response status is `200` instead of `401` or `403`.

**Why it happens.** Once Next.js flushes the initial HTML shell and starts streaming `<Suspense>` chunks, HTTP status headers are already sent and cannot change to `401` or `403`.

**Fix.** Perform access checks before streaming begins when HTTP status codes matter, such as in a Route Handler or before the `<Suspense>` boundary. Keep `<Suspense>` interrupts only when rendering the boundary UI and `noindex` tag is sufficient.

**Safe pattern.** [`apps/next-16/app/api/auth-check/route.ts`](../apps/next-16/app/api/auth-check/route.ts) and [`apps/next-16/app/examples/auth-interrupts/page.tsx`](../apps/next-16/app/examples/auth-interrupts/page.tsx).

## 14. Stricter `next/image` defaults return HTTP `400` or serve stale assets

**Symptom.** Images fail with HTTP `400`, local images with query strings stop loading, private-network images get blocked, 16-pixel icons lose an exact size slot, or updated upstream images stay cached for hours.

**Why it happens.** Next.js `16.0` tightened six `next/image` defaults at once:

- `images.qualities` now defaults to `[75]`, and any other `quality` value returns HTTP `400`.
- Local images with query strings require `images.localPatterns` with an explicit `search` entry.
- Local IP optimization is blocked unless you set `images.dangerouslyAllowLocalIP: true`.
- `images.maximumRedirects` is capped at `3`.
- `16` was removed from the default `images.imageSizes` array.
- `images.minimumCacheTTL` rose from `60` seconds to `14400` seconds (4 hours).

**Fix.** Configure `images.qualities`, `images.localPatterns`, `images.minimumCacheTTL`, `images.imageSizes`, and `images.remotePatterns` explicitly in `next.config.ts`.

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	images: {
		qualities: [75, 90],
		minimumCacheTTL: 60,
		localPatterns: [
			{
				pathname: '/assets/**',
				search: '?v=*',
			},
		],
	},
};

export default nextConfig;
```

## 15. Parallel routes fail to build without explicit `default.tsx` slots

**Symptom.** `next build` fails on routes using parallel slots (`@modal`, `@sidebar`) that previously built in Next.js `14.2.35`.

**Why it happens.** Next.js `16.0` requires an explicit `default.js` or `default.tsx` file for every parallel route slot so unmatched hard navigations have a deterministic fallback.

**Fix.** Add a `default.tsx` file inside every `@slot` directory, returning `null` or the slot's fallback component.

```tsx
export default function DefaultSlot() {
	return null;
}
```

## 16. Removed CLI commands, config keys, and request fields break upgrades

**Symptom.** Scripts fail with `next lint` unknown command errors, `next.config.ts` rejects runtime config or experimental PPR keys, or `proxy.ts` cannot read `request.geo` or `request.ip`.

**Why it happens.** Next.js removed `NextRequest.geo` and `NextRequest.ip` in `15.0`, and removed `next lint`, AMP support, `serverRuntimeConfig`, `publicRuntimeConfig`, `experimental.ppr`, `experimental.dynamicIO`, and `experimental.useCache` in `16.0`.

**Fix.** Replace `next lint` with the ESLint CLI using flat config. Replace `serverRuntimeConfig` and `publicRuntimeConfig` with `process.env` and `NEXT_PUBLIC_*` variables. Replace `experimental.ppr`, `experimental.dynamicIO`, and `experimental.useCache` with `cacheComponents: true`. Read geolocation and IP address from your hosting platform headers instead of `NextRequest`.

**Safe pattern.** [`apps/next-16/next.config.ts`](../apps/next-16/next.config.ts) and [`apps/next-16/app/examples/tooling/page.tsx`](../apps/next-16/app/examples/tooling/page.tsx).
