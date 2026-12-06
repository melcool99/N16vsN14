import { spawn } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const catalog = JSON.parse(
  await readFile(path.join(rootDir, 'topics.json'), 'utf8')
)

const next14Port = catalog.versions.baseline.port
const next16Port = catalog.versions.latest.port
const next14Url = `http://127.0.0.1:${next14Port}`
const next16Url = `http://127.0.0.1:${next16Port}`

function startServer(appDir, port) {
  const cwd = path.join(rootDir, appDir)
  const nextBin = path.join(cwd, 'node_modules', '.bin', 'next')
  const child = spawn(nextBin, ['start', '-p', String(port)], {
    cwd,
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, NODE_ENV: 'production' },
  })

  let stderr = ''
  child.stderr.on('data', (chunk) => {
    stderr += chunk.toString()
  })

  const stop = () => {
    if (child.pid) {
      try {
        process.kill(-child.pid, 'SIGTERM')
      } catch {
        child.kill('SIGTERM')
      }
    }
  }

  return { child, stop, getStderr: () => stderr }
}

async function waitForServer(baseUrl, label, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(baseUrl)
      if (res.status < 500) {
        return
      }
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250))
      continue
    }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error(`${label} did not become ready at ${baseUrl} within ${timeoutMs}ms`)
}

const results = []

async function check(name, fn) {
  try {
    const detail = await fn()
    results.push({ name, passed: true, detail: detail ?? 'ok' })
  } catch (error) {
    results.push({
      name,
      passed: false,
      detail: error instanceof Error ? error.message : String(error),
    })
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message)
  }
}

const server14 = startServer(catalog.versions.baseline.appDir, next14Port)
const server16 = startServer(catalog.versions.latest.appDir, next16Port)

try {
  await Promise.all([
    waitForServer(next14Url, 'Next.js 14.2.35'),
    waitForServer(next16Url, 'Next.js 16.5.0'),
  ])

  await check('Index pages render all 8 topics from topics.json', async () => {
    const [html14, html16] = await Promise.all([
      fetch(next14Url).then((r) => {
        assert(r.status === 200, `Next 14 / returned ${r.status}`)
        return r.text()
      }),
      fetch(next16Url).then((r) => {
        assert(r.status === 200, `Next 16 / returned ${r.status}`)
        return r.text()
      }),
    ])
    for (const topic of catalog.topics) {
      assert(html14.includes(topic.title), `Next 14 / missing topic title "${topic.title}"`)
      assert(html16.includes(topic.title), `Next 16 / missing topic title "${topic.title}"`)
    }
    return `verified ${catalog.topics.length} topics on both apps`
  })

  await check('All 8 paired topic routes return HTTP 200 on both apps', async () => {
    for (const topic of catalog.topics) {
      const [res14, res16] = await Promise.all([
        fetch(`${next14Url}${topic.route}`),
        fetch(`${next16Url}${topic.route}`),
      ])
      assert(res14.status === 200, `Next 14 ${topic.route} returned ${res14.status}`)
      assert(res16.status === 200, `Next 16 ${topic.route} returned ${res16.status}`)
    }
    return `16/16 routes returned 200`
  })

  await check('Async request APIs render dynamic params and searchParams', async () => {
    const route = '/examples/async-request-apis/demo-item?view=detailed'
    const [html14, html16] = await Promise.all([
      fetch(`${next14Url}${route}`).then((r) => r.text()),
      fetch(`${next16Url}${route}`).then((r) => r.text()),
    ])
    assert(html14.includes('demo-item') && html14.includes('detailed'), 'Next 14 missing param/query values')
    assert(html14.includes('data-next-version="14.2.35"'), 'Next 14 missing version marker')
    assert(html16.includes('demo-item') && html16.includes('detailed'), 'Next 16 missing param/query values')
    assert(html16.includes('data-next-version="16.5.0"'), 'Next 16 missing version marker')
    return 'params and searchParams matched on both versions'
  })

  await check('GET /api/time default caching flipped from cached (14) to uncached (16.5)', async () => {
    const first14 = await fetch(`${next14Url}/api/time`).then((r) => r.json())
    await new Promise((resolve) => setTimeout(resolve, 40))
    const second14 = await fetch(`${next14Url}/api/time`).then((r) => r.json())
    assert(
      first14.nonce === second14.nonce && first14.generatedAt === second14.generatedAt,
      `Expected Next 14 /api/time to stay cached, got ${first14.nonce} vs ${second14.nonce}`
    )

    const first16 = await fetch(`${next16Url}/api/time`).then((r) => r.json())
    await new Promise((resolve) => setTimeout(resolve, 40))
    const second16 = await fetch(`${next16Url}/api/time`).then((r) => r.json())
    assert(
      first16.nonce !== second16.nonce,
      `Expected Next 16 /api/time to be uncached by default, got same nonce ${first16.nonce}`
    )
    return `14.2.35 cached nonce=${first14.nonce}; 16.5.0 fresh nonces=${first16.nonce} -> ${second16.nonce}`
  })

  await check('middleware.ts (14) vs proxy.ts (16.5) headers and redirect', async () => {
    const [res14, res16, redir14, redir16] = await Promise.all([
      fetch(`${next14Url}/examples/proxy-vs-middleware`),
      fetch(`${next16Url}/examples/proxy-vs-middleware`),
      fetch(`${next14Url}/legacy-redirect`, { redirect: 'manual' }),
      fetch(`${next16Url}/legacy-redirect`, { redirect: 'manual' }),
    ])
    assert(res14.headers.get('x-handled-by') === 'next14-middleware', `Unexpected Next 14 header: ${res14.headers.get('x-handled-by')}`)
    assert(res14.headers.get('x-runtime-model') === 'edge-only', `Unexpected Next 14 runtime header: ${res14.headers.get('x-runtime-model')}`)
    assert(res16.headers.get('x-handled-by') === 'next16-proxy', `Unexpected Next 16 header: ${res16.headers.get('x-handled-by')}`)
    assert(res16.headers.get('x-runtime-model') === 'nodejs-only', `Unexpected Next 16 runtime header: ${res16.headers.get('x-runtime-model')}`)
    assert(redir14.status === 307 && (redir14.headers.get('location') ?? '').includes('/examples/proxy-vs-middleware?from=legacy'), `Next 14 redirect failed: ${redir14.status}`)
    assert(redir16.status === 307 && (redir16.headers.get('location') ?? '').includes('/examples/proxy-vs-middleware?from=legacy'), `Next 16 redirect failed: ${redir16.status}`)
    return 'headers and 307 redirects verified on both apps'
  })

  await check('after() schedules post-response work in Next 16.5 vs inline blocking in Next 14', async () => {
    const res14 = await fetch(`${next14Url}/api/after-demo`).then((r) => r.json())
    assert(res14.mode === 'blocking-inline', `Unexpected Next 14 after-demo mode: ${res14.mode}`)

    const res16 = await fetch(`${next16Url}/api/after-demo`).then((r) => r.json())
    assert(res16.mode === 'non-blocking-after' && res16.scheduled === true, `Unexpected Next 16 after-demo payload: ${JSON.stringify(res16)}`)

    let events = []
    for (let attempt = 0; attempt < 10; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 60))
      const logRes = await fetch(`${next16Url}/api/after-demo?read=1`).then((r) => r.json())
      if (Array.isArray(logRes.events) && logRes.events.length > 0) {
        events = logRes.events
        break
      }
    }
    assert(events.length > 0, 'Expected after() callback to record an audit event')
    return `Next 16 after() recorded ${events.length} post-response event(s)`
  })

  await check('Auth interrupts: 401/403 API statuses and Next 16.5 boundary rendering', async () => {
    const [g14, m14, a14, g16, m16, a16] = await Promise.all([
      fetch(`${next14Url}/api/auth-check?role=guest`),
      fetch(`${next14Url}/api/auth-check?role=member`),
      fetch(`${next14Url}/api/auth-check?role=admin`),
      fetch(`${next16Url}/api/auth-check?role=guest`),
      fetch(`${next16Url}/api/auth-check?role=member`),
      fetch(`${next16Url}/api/auth-check?role=admin`),
    ])
    assert(g14.status === 401 && m14.status === 403 && a14.status === 200, `Next 14 /api/auth-check statuses: ${g14.status}/${m14.status}/${a14.status}`)
    assert(g16.status === 401 && m16.status === 403 && a16.status === 200, `Next 16 /api/auth-check statuses: ${g16.status}/${m16.status}/${a16.status}`)

    const [unauthHtml, forbidHtml] = await Promise.all([
      fetch(`${next16Url}/examples/auth-interrupts?role=guest`).then((r) => r.text()),
      fetch(`${next16Url}/examples/auth-interrupts?role=member`).then((r) => r.text()),
    ])
    assert(
      unauthHtml.includes('NEXT_HTTP_ERROR_FALLBACK;401') &&
        unauthHtml.includes('Authentication Required') &&
        unauthHtml.includes('noindex'),
      'Next 16 missing unauthorized.tsx streamed boundary or noindex'
    )
    assert(
      forbidHtml.includes('NEXT_HTTP_ERROR_FALLBACK;403') &&
        forbidHtml.includes('Insufficient Permissions') &&
        forbidHtml.includes('noindex'),
      'Next 16 missing forbidden.tsx streamed boundary or noindex'
    )
    return '401/403 API codes and streamed unauthorized.tsx / forbidden.tsx boundaries with noindex verified'
  })

  await check('Static navigation guide returns HTTP 200 on both apps', async () => {
    const [r14, r16] = await Promise.all([
      fetch(`${next14Url}/examples/navigation/static-guide`),
      fetch(`${next16Url}/examples/navigation/static-guide`),
    ])
    assert(r14.status === 200, `Next 14 static-guide returned ${r14.status}`)
    assert(r16.status === 200, `Next 16 static-guide returned ${r16.status}`)
    return 'both static guides returned 200'
  })
} finally {
  server14.stop()
  server16.stop()
}

let failures = 0
for (const result of results) {
  const badge = result.passed ? 'PASS' : 'FAIL'
  console.log(`[${badge}] ${result.name} (${result.detail})`)
  if (!result.passed) {
    failures += 1
  }
}

if (failures > 0) {
  const err14 = server14.getStderr().trim()
  const err16 = server16.getStderr().trim()
  if (err14) console.error('\nNext 14 stderr:\n', err14)
  if (err16) console.error('\nNext 16 stderr:\n', err16)
  process.exit(1)
}
