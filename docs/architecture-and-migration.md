# Architecture changes and migration guide

Next.js `14.2.35` and Next.js `16.5.0` follow different rules for when server work runs, how responses cache, and where request interception executes. This guide explains why Next.js changed each mechanism, shows before and after code that matches the runnable apps in this repository, and lays out an ordered upgrade plan.

## Why Next.js redesigned the App Router model

Four design problems in Next.js `14.x` drove the breaking changes introduced across `15.0` through `16.5`.

### Implicit caching hid stale data behind defaults

In Next.js `14.2.35`, `fetch()`, `GET` Route Handlers, and Client Router Cache page segments cached automatically unless a caller opted out. Developers saw stale timestamps on `GET` endpoints, added `export const dynamic = 'force-dynamic'` across entire routes to defeat hidden caches, and lost static prerendering for the whole page.

Next.js `15.0` flipped those three defaults to uncached. Next.js `16.0` then introduced Cache Components (`cacheComponents: true`, recommended default in `16.4`) so caching became an explicit opt-in at the component or function boundary. You mark reusable work with `'use cache'`, attach lifetimes with `cacheLife()`, tag entries with `cacheTag()`, and place request-time code inside `<Suspense>`. Legacy route segment configs (`dynamic`, `revalidate`, and `fetchCache`) disappeared under Cache Components because whole-route switches cannot express a page that mixes a static shell, cached product blocks, and live user state.

### Synchronous request APIs blocked partial prerendering

In Next.js `14.2.35`, `params`, `searchParams`, `cookies()`, `headers()`, and `draftMode()` returned values synchronously. The server had to resolve the incoming request before React could render any component reading those values. As a result, Next.js could not separate static shell work from request-time work during prerendering.

Making every request API return a Promise in `15.0`, then removing the synchronous compatibility fallback in `16.0`, lets React suspend at the exact `await` site. The static shell streams immediately, and the suspended subtree resolves once request data is ready.

### Edge-only middleware split the runtime model

In Next.js `14.2.35`, `middleware.ts` ran only on the Edge runtime. Teams hit missing Node.js APIs, failed imports from database or crypto packages, and mismatched behavior between request interception and Server Components.

Next.js `16.0` deprecated `middleware.ts` and introduced `proxy.ts`, which exports `proxy(request: NextRequest)` and runs strictly on the `nodejs` runtime. The new name clarifies intent. `proxy.ts` is a lightweight network boundary for rewrites, redirects, and header checks, not a second application layer. Apps that still require Edge runtime execution stay on `middleware.ts`.

### Static regressions previously went unnoticed until production

In Next.js `14.2.35`, adding `cookies()` or `headers()` deep inside a shared layout quietly turned a static route into a dynamic route. You discovered the regression only after latency climbed or cache hit ratios fell.

Next.js `16.4` added `partialPrefetching: true` with `export const ensureStatic = 'shell' | 'prefetch' | 'navigation'`. The compiler now fails the build whenever request-time APIs leak into a stage you declared static. Next.js `16.5` paired that guarantee with `<Link prefetch="navigation">` and `useLinkStatus()` from `15.3` so navigations can prefetch static shells predictably and display pending state when dynamic data streams.

## Before and after code comparisons

Each example below pairs the Next.js `14.2.35` pattern in `apps/next-14` with the Next.js `16.5.0` pattern in `apps/next-16`.

### Async request APIs

Next.js `14.2.35` reads `params`, `searchParams`, `cookies()`, `headers()`, and `draftMode()` synchronously (`apps/next-14/app/examples/async-request-apis/[slug]/page.tsx`).

```tsx
import { cookies, draftMode, headers } from 'next/headers';

export default function AsyncRequestDemoPage({
	params,
	searchParams,
}: {
	params: { slug: string };
	searchParams: { view?: string };
}) {
	const cookieStore = cookies();
	const headerList = headers();
	const { isEnabled } = draftMode();
	const userAgent = headerList.get('user-agent') ?? 'unknown';
	const theme = cookieStore.get('theme')?.value ?? 'default';

	return (
		<main>
			<h1>{params.slug}</h1>
			<p>View: {searchParams.view ?? 'summary'}</p>
			<p>Theme: {theme}</p>
			<p>Draft mode: {String(isEnabled)}</p>
			<p>User agent: {userAgent}</p>
		</main>
	);
}
```

Next.js `16.5.0` awaits every request API, uses the global `PageProps` helper, and wraps request-time rendering in `<Suspense>` under `cacheComponents: true` (`apps/next-16/app/examples/async-request-apis/[slug]/page.tsx`).

```tsx
import { Suspense } from 'react';
import { cookies, draftMode, headers } from 'next/headers';

async function RequestDetails({
	params,
	searchParams,
}: PageProps<'/examples/async-request-apis/[slug]'>) {
	const [{ slug }, query, cookieStore, headerList, draft] = await Promise.all([
		params,
		searchParams,
		cookies(),
		headers(),
		draftMode(),
	]);

	const view = Array.isArray(query.view) ? query.view[0] : (query.view ?? 'summary');
	const theme = cookieStore.get('theme')?.value ?? 'default';
	const userAgent = headerList.get('user-agent') ?? 'unknown';

	return (
		<section>
			<h1>{slug}</h1>
			<p>View: {view}</p>
			<p>Theme: {theme}</p>
			<p>Draft mode: {String(draft.isEnabled)}</p>
			<p>User agent: {userAgent}</p>
		</section>
	);
}

export default function AsyncRequestDemoPage(
	props: PageProps<'/examples/async-request-apis/[slug]'>,
) {
	return (
		<main>
			<Suspense fallback={<p>Loading request details...</p>}>
				<RequestDetails {...props} />
			</Suspense>
		</main>
	);
}
```

### Opt-in caching, `'use cache'`, `updateTag()`, and `refresh()`

Next.js `14.2.35` relies on route-level `revalidate`, `unstable_cache`, and single-argument `revalidateTag(tag)` (`apps/next-14/app/examples/caching/page.tsx`).

```tsx
import { revalidateTag, unstable_cache } from 'next/cache';

export const revalidate = 60;

const getCatalogSnapshot = unstable_cache(
	async () => ({
		generatedAt: new Date().toISOString(),
	}),
	['catalog-snapshot'],
	{ tags: ['catalog'], revalidate: 60 },
);

async function invalidateCatalog() {
	'use server';
	revalidateTag('catalog');
}
```

Next.js `16.5.0` enables `cacheComponents: true` in `next.config.ts` and declares caching explicitly with `'use cache'`, `cacheLife()`, `cacheTag()`, `updateTag()`, `refresh()`, and two-argument `revalidateTag(tag, profile)` (`apps/next-16/app/examples/caching/page.tsx`).

```tsx
import { cacheLife, cacheTag, refresh, revalidateTag, updateTag } from 'next/cache';

async function getCatalogSnapshot() {
	'use cache';
	cacheLife('minutes');
	cacheTag('catalog');

	return {
		generatedAt: new Date().toISOString(),
	};
}

async function saveCatalogImmediate() {
	'use server';
	updateTag('catalog');
}

async function revalidateCatalogStaleWhileRevalidate() {
	'use server';
	revalidateTag('catalog', 'max');
}

async function refreshUncachedOnly() {
	'use server';
	refresh();
}
```

### `middleware.ts` replaced by `proxy.ts`

Next.js `14.2.35` defines `apps/next-14/middleware.ts` on the Edge runtime.

```ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
	if (request.nextUrl.pathname === '/legacy-redirect') {
		return NextResponse.redirect(new URL('/examples/proxy-vs-middleware', request.url));
	}

	const response = NextResponse.next();
	response.headers.set('x-boundary', 'next-14-middleware');
	return response;
}

export const config = {
	matcher: ['/examples/proxy-vs-middleware', '/legacy-redirect'],
};
```

Next.js `16.5.0` defines `apps/next-16/proxy.ts` on the Node.js runtime.

```ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
	if (request.nextUrl.pathname === '/legacy-redirect') {
		return NextResponse.redirect(new URL('/examples/proxy-vs-middleware', request.url));
	}

	const response = NextResponse.next();
	response.headers.set('x-boundary', 'next-16-proxy');
	return response;
}

export const config = {
	matcher: ['/examples/proxy-vs-middleware', '/legacy-redirect'],
};
```

### Forms, `useActionState`, `after()`, and `connection()`

Next.js `14.2.35` uses `useFormState` from `react-dom` for mutations and `unstable_noStore()` for dynamic opt-in (`apps/next-14/app/examples/forms/page.tsx` and `apps/next-14/app/examples/after-and-connection/page.tsx`).

```tsx
'use client';

import { useFormState, useFormStatus } from 'react-dom';

function SubmitButton() {
	const { pending } = useFormStatus();
	return <button type="submit">{pending ? 'Saving...' : 'Save'}</button>;
}

export function LegacyForm({ action }: { action: (prev: string, fd: FormData) => Promise<string> }) {
	const [message, formAction] = useFormState(action, '');
	return (
		<form action={formAction}>
			<input name="note" />
			<SubmitButton />
			<p>{message}</p>
		</form>
	);
}
```

Next.js `16.5.0` uses `<Form>` from `next/form` for client-side GET search, `useActionState` from `react` with built-in `isPending`, `connection()` inside `<Suspense>`, and `after()` for non-blocking post-response work (`apps/next-16/app/examples/forms/page.tsx` and `apps/next-16/app/api/after-demo/route.ts`).

```tsx
'use client';

import Form from 'next/form';
import { useActionState } from 'react';

export function ModernForms({
	action,
}: {
	action: (prev: string, fd: FormData) => Promise<string>;
}) {
	const [message, formAction, isPending] = useActionState(action, '');

	return (
		<div>
			<Form action="/examples/forms">
				<input name="q" placeholder="Filter without full reload" />
				<button type="submit">Search</button>
			</Form>

			<form action={formAction}>
				<input name="note" />
				<button type="submit" disabled={isPending}>
					{isPending ? 'Saving...' : 'Save'}
				</button>
				<p>{message}</p>
			</form>
		</div>
	);
}
```

```ts
import { after, NextResponse } from 'next/server';

export async function GET() {
	const startedAt = new Date().toISOString();

	after(async () => {
		console.log('Recorded post-response audit entry at', startedAt);
	});

	return NextResponse.json({ startedAt, queued: true });
}
```

### Static shell enforcement and `next.config.ts`

Next.js `14.2.35` configures JavaScript modules in `apps/next-14/next.config.mjs` and relies on route-wide `export const dynamic = 'force-static'`.

```js
/** @type {import('next').NextConfig} */
const nextConfig = {};

export default nextConfig;
```

Next.js `16.5.0` uses native TypeScript in `apps/next-16/next.config.ts` with top-level `cacheComponents`, `reactCompiler`, `typedRoutes`, `partialPrefetching`, and `experimental.authInterrupts`.

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	cacheComponents: true,
	reactCompiler: true,
	typedRoutes: true,
	partialPrefetching: true,
	experimental: {
		authInterrupts: true,
	},
};

export default nextConfig;
```

A route that must stay static at navigation time exports `ensureStatic` (`apps/next-16/app/examples/navigation/static-guide/page.tsx`).

```tsx
export const ensureStatic = 'navigation';

export default function StaticGuidePage() {
	return <main>This shell is verified static at build time.</main>;
}
```

## Step-by-step migration sequence

Upgrade an existing Next.js `14.2.35` codebase to Next.js `16.5.0` in the order below so each step stays verifiable.

1. Upgrade your local and CI runtimes to Node.js `20.9.0` or newer and TypeScript `5.1.0` or newer.
2. Upgrade packages to `next@16.5.0`, `react@19.3.1`, `react-dom@19.3.1`, `@types/react`, and `@types/react-dom`, or run `next upgrade` (with `--agent` for agent-assisted upgrades or `--ci` in CI pipelines).
3. Run the async request API codemod to convert `params`, `searchParams`, `cookies()`, `headers()`, `draftMode()`, and metadata `id` handlers to `async` and `await`.

```bash
npx @next/codemod@canary next-async-request-api .
```

4. Rename `next.config.mjs` to `next.config.ts` if you want typed configuration. Remove deleted keys (`serverRuntimeConfig`, `publicRuntimeConfig`, `experimental.ppr`, `experimental.dynamicIO`, `experimental.useCache`) and rename `skipMiddlewareUrlNormalize` to `skipProxyUrlNormalize`.
5. Audit custom `webpack` functions in `next.config.ts`. Either migrate aliases and loaders to top-level `turbopack`, or explicitly pass `--webpack` to `next build` until migration finishes.
6. Replace `next lint` scripts in `package.json` with direct ESLint CLI commands using flat config.
7. Audit `next/image` configuration for the stricter `16.0` defaults. Add `images.localPatterns` with `search` for local query strings, list all custom `images.qualities` values beyond `[75]`, review `images.minimumCacheTTL` (`14400` seconds), and replace `images.domains` with `images.remotePatterns`.
8. Replace `useFormState` from `react-dom` with `useActionState` from `react`, and replace `unstable_noStore()` with `connection()`.
9. Update every `revalidateTag(tag)` call to either `revalidateTag(tag, 'max')` (or another profile) or `updateTag(tag)` inside Server Actions.
10. Rename `middleware.ts` to `proxy.ts` and export `proxy(request)` if your interception code runs on Node.js. Keep `middleware.ts` if your deployment requires the Edge runtime.
11. Enable `cacheComponents: true`, remove legacy `dynamic`, `revalidate`, and `fetchCache` segment exports, wrap request-time components in `<Suspense>`, and add explicit `'use cache'`, `cacheLife()`, and `cacheTag()` calls where you want shared caching.
12. Add explicit `default.tsx` files to every parallel route slot, then run `tsc --noEmit` and `next build` to verify the migrated application.
13. Optionally enable `reactCompiler: true` (after installing `babel-plugin-react-compiler`), `typedRoutes: true`, and `partialPrefetching: true` with `ensureStatic` on routes whose static shell must not regress.
