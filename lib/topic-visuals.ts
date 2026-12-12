import type { TopicId } from './topics'

export interface TopicVisualSpec {
  flow14: string[]
  flow16: string[]
  flowNote: string
  file14: string
  code14: string
  file16: string
  code16: string
  useCases: { when: string; pick: string }[]
  gotchas: { trap: string; fix: string }[]
}

export const topicVisuals: Record<TopicId, TopicVisualSpec> = {
  'async-request-apis': {
    flow14: ['Request', 'Sync params / headers()', 'Full Dynamic Render', 'HTML'],
    flow16: ['Request', 'Static Shell First', '<Suspense> + await params', 'Streamed HTML'],
    flowNote: 'Async promises let Next.js prerender the outer shell before request data resolves.',
    file14: 'app/items/[slug]/page.tsx (14.2.35)',
    code14: `import { cookies, headers } from 'next/headers'

export default function Page({
  params,
  searchParams,
}: {
  params: { slug: string }
  searchParams: { view?: string }
}) {
  const ua = headers().get('user-agent')
  const theme = cookies().get('theme')?.value
  return <p>{params.slug} / {searchParams.view} / {theme} / {ua}</p>
}`,
    file16: 'app/items/[slug]/page.tsx (16.5.0)',
    code16: `import { Suspense } from 'react'
import { cookies, headers } from 'next/headers'

async function RequestDetails({ params, searchParams }: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ view?: string }>
}) {
  const { slug } = await params
  const { view } = await searchParams
  const ua = (await headers()).get('user-agent')
  const theme = (await cookies()).get('theme')?.value
  return <p>{slug} / {view} / {theme} / {ua}</p>
}

export default function Page(props: PageProps<'/items/[slug]'>) {
  return (
    <Suspense fallback={<p>Loading request...</p>}>
      <RequestDetails {...props} />
    </Suspense>
  )
}`,
    useCases: [
      { when: 'Server Component reading params or cookies', pick: 'await inside <Suspense>' },
      { when: 'Client Component receiving Promise props', pick: 'Unwrap with React.use()' },
      { when: 'Upgrading a large 14.x codebase', pick: 'npx @next/codemod@canary next-async-request-api .' },
    ],
    gotchas: [
      {
        trap: 'Sync fallback from Next.js 15 was deleted in 16.0',
        fix: 'Await every params, searchParams, cookies(), headers(), and draftMode() call.',
      },
      {
        trap: 'Awaiting request APIs outside <Suspense> fails next build',
        fix: 'Move the await into a child component wrapped by <Suspense> or loading.tsx.',
      },
      {
        trap: 'Metadata icon, opengraph-image, and sitemap id are also async',
        fix: 'Await params and id inside metadata image and sitemap generators too.',
      },
    ],
  },
  'caching-and-use-cache': {
    flow14: ['GET /api/time or fetch()', 'Cached by Default', 'Stale Until Rebuild', '1-arg revalidateTag'],
    flow16: ['GET /api/time or fetch()', 'Dynamic by Default', "Opt-in 'use cache' + cacheLife", 'updateTag / revalidateTag(tag, "max")'],
    flowNote: 'Caching flipped from hidden defaults to explicit directives and tag lifetimes.',
    file14: 'app/catalog/page.tsx (14.2.35)',
    code14: `import { unstable_cache, revalidateTag } from 'next/cache'

export const revalidate = 60

const getCatalog = unstable_cache(
  async () => db.items.findMany(),
  ['catalog'],
  { tags: ['catalog'] }
)

export async function addItem(name: string) {
  'use server'
  await db.items.create({ name })
  revalidateTag('catalog')
}`,
    file16: 'app/catalog/data.ts + actions.ts (16.5.0)',
    code16: `import { cacheLife, cacheTag, updateTag, revalidateTag, refresh } from 'next/cache'

export async function getCatalog() {
  'use cache'
  cacheLife('minutes')
  cacheTag('catalog')
  return db.items.findMany()
}

export async function addItem(name: string) {
  'use server'
  await db.items.create({ name })
  updateTag('catalog')
}

export async function triggerSWR() {
  'use server'
  revalidateTag('catalog', 'max')
}`,
    useCases: [
      { when: 'User just submitted a form (read-your-own-writes)', pick: 'updateTag(tag) in Server Action' },
      { when: 'CMS webhook or background refresh', pick: "revalidateTag(tag, 'max') in Route Handler" },
      { when: 'Rerun uncached dynamic UI only', pick: 'refresh() in Server Action' },
      { when: 'Shared cache across serverless nodes', pick: "'use cache: remote' (carries over deploys in 16.5)" },
      { when: 'Per-user cached view reading cookies()', pick: "'use cache: private'" },
    ],
    gotchas: [
      {
        trap: 'export const dynamic / revalidate errors under cacheComponents: true',
        fix: "Delete route segment cache flags; use 'use cache', cacheLife, and <Suspense>.",
      },
      {
        trap: 'updateTag() and refresh() throw inside Route Handlers',
        fix: "Call them only in Server Actions; use revalidateTag(tag, 'max') in Route Handlers.",
      },
      {
        trap: 'Calling cookies() or headers() directly inside use cache throws',
        fix: "Read request values outside and pass primitives as arguments (or use 'use cache: private').",
      },
    ],
  },
  'proxy-vs-middleware': {
    flow14: ['Incoming Request', 'middleware.ts', 'Edge Runtime Only', 'Route Render'],
    flow16: ['Incoming Request', 'proxy.ts', 'Node.js Runtime Only', 'Route Render'],
    flowNote: 'proxy.ts clarifies the network boundary and runs exclusively on Node.js.',
    file14: 'middleware.ts (14.2.35)',
    code14: `import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === '/legacy-redirect') {
    return NextResponse.redirect(new URL('/examples/proxy-vs-middleware', request.url))
  }
  const res = NextResponse.next()
  res.headers.set('x-handled-by', 'next14-middleware')
  return res
}`,
    file16: 'proxy.ts (16.5.0)',
    code16: `import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/legacy-redirect') {
    return NextResponse.redirect(new URL('/examples/proxy-vs-middleware', request.url))
  }
  const res = NextResponse.next()
  res.headers.set('x-handled-by', 'next16-proxy')
  return res
}`,
    useCases: [
      { when: 'Redirects, rewrites, header/cookie tagging on Node.js', pick: 'proxy.ts' },
      { when: 'Hard requirement for Edge runtime execution', pick: 'Stay on middleware.ts' },
      { when: 'Full database session checks', pick: 'Server Component Data Access Layer, not proxy' },
    ],
    gotchas: [
      {
        trap: 'proxy.ts rejects runtime: "edge"',
        fix: 'proxy.ts is locked to nodejs. Keep middleware.ts only if you require Edge.',
      },
      {
        trap: 'Missing matcher runs proxy.ts on _next/static and images',
        fix: 'Always define config.matcher excluding _next/static and static assets.',
      },
      {
        trap: 'Config flag skipMiddlewareUrlNormalize renamed',
        fix: 'Update to skipProxyUrlNormalize in next.config.ts.',
      },
    ],
  },
  'forms-and-actions': {
    flow14: ['<form method="get">', 'Full Document Reload', 'Client State Lost', 'useFormState (react-dom)'],
    flow16: ['<Form action="/search">', 'Prefetched Client Nav', 'Client State Kept', 'useActionState (react)'],
    flowNote: 'next/form turns GET forms into client navigations; React 19 unifies action pending state.',
    file14: 'app/forms/client-form.tsx (14.2.35)',
    code14: `'use client'
import { useFormState, useFormStatus } from 'react-dom'

function SubmitBtn() {
  const { pending } = useFormStatus()
  return <button disabled={pending}>{pending ? 'Saving...' : 'Save'}</button>
}

export function NoteForm() {
  const [state, action] = useFormState(saveNote, initial)
  return (
    <form action={action}>
      <input name="note" />
      <SubmitBtn />
    </form>
  )
}`,
    file16: 'app/forms/page.tsx + client-form.tsx (16.5.0)',
    code16: `import Form from 'next/form'
import { useActionState } from 'react'

export function SearchBar() {
  return (
    <Form action="/examples/forms">
      <input name="q" placeholder="Prefetched GET nav..." />
      <button type="submit">Search</button>
    </Form>
  )
}

export function NoteForm() {
  const [state, formAction, isPending] = useActionState(saveNote, initial)
  return (
    <form action={formAction}>
      <input name="note" />
      <button disabled={isPending}>{isPending ? 'Saving...' : 'Save'}</button>
    </form>
  )
}`,
    useCases: [
      { when: 'Search or filter bars navigating to a URL with query params', pick: '<Form> from next/form' },
      { when: 'Mutations needing inline pending state and server return data', pick: 'React 19 useActionState' },
      { when: 'Hard reload or external URL submission', pick: 'Native HTML <form>' },
    ],
    gotchas: [
      {
        trap: 'useFormState from react-dom is deprecated in React 19',
        fix: 'Import useActionState from react and read its 3rd tuple item isPending.',
      },
      {
        trap: 'next/form only turns string actions into GET client navigations',
        fix: 'Pass a route string for GET search; pass a Server Action function for POST mutations.',
      },
    ],
  },
  'after-and-connection': {
    flow14: ['Request', 'unstable_noStore()', 'Await Audit Log (Blocks!)', 'Send Response'],
    flow16: ['Request', 'await connection()', 'Send Response Immediately', 'after() Runs Post-Send'],
    flowNote: 'connection() opts into request-time rendering; after() moves non-critical work off the response path.',
    file14: 'app/api/after-demo/route.ts (14.2.35)',
    code14: `import { unstable_noStore as noStore } from 'next/cache'

export async function GET() {
  noStore()
  await writeAuditLog()
  return Response.json({ mode: 'blocking-inline' })
}`,
    file16: 'app/api/after-demo/route.ts (16.5.0)',
    code16: `import { after, connection } from 'next/server'
import { headers } from 'next/headers'

export async function GET() {
  after(async () => {
    const ua = (await headers()).get('user-agent')
    await writeAuditLog(ua)
  })
  return Response.json({ mode: 'non-blocking-after', scheduled: true })
}`,
    useCases: [
      { when: 'Analytics, audit logging, or metrics after response', pick: 'after() from next/server' },
      { when: 'Per-request Date.now(), Math.random(), or sync SQLite', pick: 'await connection() inside <Suspense>' },
      { when: 'Billing, emails, or guaranteed retries', pick: 'Durable job queue (not after())' },
    ],
    gotchas: [
      {
        trap: 'Calling headers() or cookies() inside after() in a Server Component throws',
        fix: 'Read headers()/cookies() before after() in pages; Route Handlers allow reading inside after().',
      },
      {
        trap: 'after() is best-effort and not retried if the server stops',
        fix: 'Use after() for telemetry and logs; use a durable queue for payments or emails.',
      },
      {
        trap: 'after() does not force a static page to become dynamic',
        fix: 'Pair with connection() or request APIs if you want per-request execution.',
      },
    ],
  },
  'auth-interrupts': {
    flow14: ['Role Check', 'Manual redirect() or 200 JSX', 'No 401/403 Boundary', 'Custom Boilerplate'],
    flow16: ['Role Check', 'unauthorized() / forbidden()', 'unauthorized.tsx / forbidden.tsx', '401/403 + noindex'],
    flowNote: 'Semantic auth interrupts replace ad-hoc redirects and emit noindex metadata automatically.',
    file14: 'app/admin/page.tsx (14.2.35)',
    code14: `export default function AdminPage({ searchParams }: { searchParams: { role?: string } }) {
  if (!searchParams.role || searchParams.role === 'guest') {
    return <div>Please sign in (still returns HTTP 200!)</div>
  }
  if (searchParams.role !== 'admin') {
    return <div>Forbidden (still returns HTTP 200!)</div>
  }
  return <div>Admin panel</div>
}`,
    file16: 'app/admin/page.tsx + forbidden.tsx (16.5.0)',
    code16: `import { forbidden, unauthorized } from 'next/navigation'

export async function AdminPanel({ searchParams }: {
  searchParams: Promise<{ role?: string }>
}) {
  const { role } = await searchParams
  if (!role || role === 'guest') unauthorized()
  if (role === 'member') forbidden()
  return <div>Admin panel</div>
}`,
    useCases: [
      { when: 'Unauthenticated visitor hits protected route', pick: 'unauthorized() + unauthorized.tsx (401)' },
      { when: 'Signed-in user lacks permission or role', pick: 'forbidden() + forbidden.tsx (403)' },
      { when: 'API endpoint returning true HTTP 401/403', pick: 'unauthorized() / forbidden() in Route Handler' },
    ],
    gotchas: [
      {
        trap: 'Inside <Suspense> after streaming starts, HTTP status stays 200',
        fix: 'Next.js still renders the boundary and injects noindex. Use Route Handlers or pre-stream checks for raw 401/403.',
      },
      {
        trap: 'Wrapping unauthorized() or forbidden() in try/catch swallows the interrupt',
        fix: 'Call unstable_rethrow(err) inside catch blocks or move the check outside try/catch.',
      },
      {
        trap: 'Calling auth interrupts in root layout fails',
        fix: 'Invoke them in route segments, pages, DAL functions, or Route Handlers.',
      },
    ],
  },
  'static-shell-and-navigation': {
    flow14: ['dynamic = "force-static"', 'Boolean Link prefetch', 'No Pending Hook', 'All-or-Nothing Route'],
    flow16: ['ensureStatic = "navigation"', 'prefetch="navigation"', 'useLinkStatus() Spinner', 'Build-Checked Static Shell'],
    flowNote: 'ensureStatic locks static guarantees at build time while useLinkStatus shows instant inline feedback.',
    file14: 'app/guide/page.tsx (14.2.35)',
    code14: `import Link from 'next/link'

export const dynamic = 'force-static'

export default function Nav() {
  return <Link href="/guide" prefetch={true}>Open guide</Link>
}`,
    file16: 'app/guide/page.tsx + link-indicator.tsx (16.5.0)',
    code16: `export const ensureStatic = 'navigation'

import Link, { useLinkStatus } from 'next/link'

function PendingDot() {
  const { pending } = useLinkStatus()
  return pending ? <span className="spinner" /> : null
}

export function Nav() {
  return (
    <Link href="/examples/navigation/static-guide" prefetch="navigation">
      Open static guide <PendingDot />
    </Link>
  )
}`,
    useCases: [
      { when: 'Marketing or docs route that must never incur per-request SSR', pick: "export const ensureStatic = 'navigation'" },
      { when: 'App layout shell static with personalized inner Suspense slots', pick: "export const ensureStatic = 'shell'" },
      { when: 'Inline spinner inside a specific clicked link', pick: 'useLinkStatus() inside <Link>' },
    ],
    gotchas: [
      {
        trap: 'useLinkStatus() does nothing outside a <Link> subtree',
        fix: 'Render the client component calling useLinkStatus() as a child inside <Link>.',
      },
      {
        trap: 'Adding cookies() to an ensureStatic route breaks next build',
        fix: 'Intentional safety net. Move dynamic reads below the ensured stage or lower the level.',
      },
    ],
  },
  'config-compiler-and-tooling': {
    flow14: ['next.config.mjs', 'Webpack Default', 'Manual useMemo', 'next lint + Loose Images'],
    flow16: ['next.config.ts', 'Turbopack + --analyze', 'reactCompiler: true', 'AGENTS.md + Strict Images'],
    flowNote: 'Next.js 16.5 promotes Turbopack, React Compiler, typedRoutes, and stricter image security to defaults.',
    file14: 'next.config.mjs (14.2.35)',
    code14: `const nextConfig = {
  experimental: {
    typedRoutes: true,
  },
  images: {
    minimumCacheTTL: 60,
  },
}
export default nextConfig`,
    file16: 'next.config.ts (16.5.0)',
    code16: `import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
  experimental: {
    authInterrupts: true,
  },
}
export default nextConfig`,
    useCases: [
      { when: 'Inspecting client bundle weight in production', pick: 'pnpm analyze (next build --analyze)' },
      { when: 'Eliminating manual useMemo/useCallback boilerplate', pick: 'reactCompiler: true + babel-plugin-react-compiler' },
      { when: 'Keeping coding agents synced to installed Next.js APIs', pick: 'AGENTS.md -> node_modules/next/dist/docs/' },
    ],
    gotchas: [
      {
        trap: 'Any custom webpack() function fails Turbopack next build in 16.x',
        fix: 'Migrate to top-level turbopack config, or pass --webpack / --turbopack explicitly.',
      },
      {
        trap: 'next lint command was removed in Next.js 16',
        fix: 'Run ESLint CLI directly with flat config.',
      },
      {
        trap: 'next/image blocks local IPs, caps redirects at 3, and limits qualities to [75]',
        fix: 'Configure images.qualities, images.localPatterns.search, or dangerouslyAllowLocalIP when needed.',
      },
    ],
  },
}
