# Choosing Next.js 16.5.0 APIs by use case

Next.js `16.5.0` splits several tasks that previously shared one mechanism into dedicated APIs. Each section below gives a decision table and concrete scenarios so you can pick the right option for your workload.

## Choosing a `'use cache'` directive

Under `cacheComponents: true`, Next.js offers three cache directives with different storage scopes and request-data rules.

| Directive | Where entries live | Can read `cookies()` or `headers()` | Carries over across deployments | Best fit |
| --- | --- | --- | --- | --- |
| `'use cache'` | Default local or configured server cache | No | Depends on cache handler | Shared public pages, navigation menus, and catalog lookups |
| `'use cache: remote'` | Shared remote cache handler across instances | No | Yes (added in `16.5`) | Multi-region or serverless fleets that need a warm shared cache across deploys |
| `'use cache: private'` | Per-client browser cache | Yes | No | Personalized widgets, user preference panels, and session-scoped views |

Use these rules when you select a directive.

- Pick `'use cache'` for data shared by every visitor when a single instance or default cache handler meets your latency target. Pair it with `cacheLife()` and `cacheTag()`.
- Pick `'use cache: remote'` when many server instances read the same expensive query and you want cached entries to survive a new deployment in Next.js `16.5`.
- Pick `'use cache: private'` when the component reads `cookies()` or `headers()` for one user and you still want client-side caching during navigations without leaking data across users.
- Skip all three directives and wrap the component in `<Suspense>` with `connection()` when every request must compute live uncached data, such as current stock counts or real-time telemetry.

## Choosing between `updateTag()`, `revalidateTag()`, and `refresh()`

Next.js `16.5.0` separates immediate mutation consistency, background stale-while-revalidate invalidation, and uncached UI refresh into three APIs.

| API | Allowed call sites | Invalidates cached server entries | Timing behavior | Best fit |
| --- | --- | --- | --- | --- |
| `updateTag(tag)` | Server Actions only | Yes | Expires and refreshes immediately for the acting user | Read-your-own-writes mutations such as saving a profile or editing a cart |
| `revalidateTag(tag, 'max')` | Server Actions and Route Handlers | Yes | Serves the stale cached value while revalidating in the background | CMS webhooks, editorial publishes, and catalog updates where slight staleness is acceptable |
| `revalidateTag(tag, { expire: 0 })` | Server Actions and Route Handlers | Yes | Expires entries immediately on the next request | Webhooks or Route Handlers that need immediate expiration outside a Server Action |
| `refresh()` | Server Actions only | No | Reruns uncached dynamic data for the current route | Updating live counters, unread badges, or uncached activity feeds without busting server caches |

Follow these concrete scenarios.

- A user renames a project in a settings form and expects to see the new title right away. Call `updateTag('projects')` inside the Server Action.
- A headless CMS fires a webhook to `/api/revalidate` after an author edits a marketing article. Call `revalidateTag('articles', 'max')` in the Route Handler so traffic stays fast during background regeneration.
- A user marks a notification as read in a dashboard that displays cached navigation alongside an uncached notification counter. Call `refresh()` in the Server Action so only the uncached counter reruns.

## Choosing an `ensureStatic` level

With `partialPrefetching: true`, exporting `ensureStatic` in a route file turns accidental dynamic regressions into build failures. Each level guards a wider portion of the route lifecycle.

| Level | What the build verifies as static | When the build fails | Best fit |
| --- | --- | --- | --- |
| `'shell'` | Initial static HTML shell | Request-time APIs execute outside `<Suspense>` and block prerendering the shell | App pages that stream personalized content inside `<Suspense>` while keeping a static outer layout |
| `'prefetch'` | Static content required for route prefetch responses | Request-time APIs leak into the prefetchable segment before navigation | Interactive routes where hover or viewport prefetches must stay cacheable at the CDN |
| `'navigation'` | Full navigation payload for instant client transitions | Any unguarded dynamic read prevents an instant static navigation | Documentation pages, marketing guides, and reference routes such as `/examples/navigation/static-guide` |

Pair `ensureStatic` with `<Link prefetch="navigation" | "shell" | "prefetch" | "auto">` in Next.js `16.5` so link prefetch behavior matches what the destination route guarantees. Add a child component calling `useLinkStatus()` when a destination still streams dynamic sections after navigation starts.

## Choosing `after()` compared with a durable job queue

`after()` from `next/server` runs best-effort post-response callbacks after Next.js finishes streaming the response, without forcing a static route to become dynamic. It does not provide persistence, retries, or dead-letter handling.

| Requirement | Use `after()` | Use a durable job queue |
| --- | --- | --- |
| Task finishes in milliseconds to a few seconds | Yes | Optional |
| Losing an event during a server crash or restart is acceptable | Yes | No |
| Needs retries, backoff, scheduling, or idempotent replay | No | Yes |
| Touches billing, email delivery, or multi-step workflows | No | Yes |
| Sends analytics beacons, audit logs, or cache warming pings | Yes | Optional |

In Server Components, read `cookies()` and `headers()` before calling `after()` and pass plain values into the callback. In Route Handlers and Server Functions, calling `cookies()` or `headers()` inside `after()` is allowed.

## Choosing `proxy.ts` compared with `middleware.ts`

Next.js `16.0` replaced `middleware.ts` with `proxy.ts` for Node.js deployments, while keeping `middleware.ts` deprecated for Edge-only workloads.

| Criteria | Use `proxy.ts` | Keep `middleware.ts` |
| --- | --- | --- |
| Runtime | `nodejs` only | `edge` only |
| Needs Node.js built-in modules or Node.js packages | Yes | No |
| Hosting requires Edge runtime execution at CDN POPs | No | Yes |
| Simple redirects, rewrites, and request header injection on Node.js | Yes | Deprecated |

Keep logic inside `proxy.ts` minimal. Perform authentication checks, database queries, and heavy authorization in Server Components, Route Handlers, or data access layers rather than turning `proxy.ts` into a second backend.

## Choosing `<Form>` from `next/form` compared with raw `<form>`

`<Form>` from `next/form` turns GET forms targeting an App Router route into prefetched client-side navigations. Standard `<form>` remains appropriate for Server Action mutations or external destinations.

| Form scenario | Use `<Form>` from `next/form` | Use HTML `<form>` |
| --- | --- | --- |
| GET search bar targeting an App Router route (`/examples/forms?q=...`) | Yes. Prefetches the target layout and performs client-side navigation while preserving client state. | No. Triggers a full document reload and resets client state. |
| POST mutation calling a Server Action with `useActionState` | Optional. Passes the action through with no extra benefit over `<form>`. | Yes. Direct fit with React 19 `useActionState` and `useFormStatus`. |
| Submitting to an external domain or triggering a file download | No | Yes |

## Choosing `unauthorized()` and `forbidden()` compared with `redirect()`

With `experimental.authInterrupts: true`, Next.js exposes `unauthorized()` and `forbidden()` for rendering dedicated error boundaries with HTTP status codes and `noindex` metadata.

| Auth failure case | Recommended API | HTTP status before streaming | Rendered UI |
| --- | --- | --- | --- |
| Missing or expired session where you want an in-place sign-in prompt | `unauthorized()` | `401` | Nearest `unauthorized.tsx` with `<meta name="robots" content="noindex" />` |
| Authenticated user lacks the required role or permission | `forbidden()` | `403` | Nearest `forbidden.tsx` with `<meta name="robots" content="noindex" />` |
| Unauthenticated user should leave the page and land on `/login` | `redirect('/login')` | `307` | Target `/login` route |

Verify authentication before streaming begins whenever you rely on an HTTP `401` or `403` status code. If `unauthorized()` or `forbidden()` runs inside a `<Suspense>` boundary after headers flush, Next.js still renders the boundary UI and `noindex` tag, while the HTTP status remains `200`.
