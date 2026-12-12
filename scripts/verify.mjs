import { spawn } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const catalog = JSON.parse(
  await readFile(path.join(rootDir, 'topics.json'), 'utf8')
)

const port = catalog.versions.latest.port ?? 3000
const baseUrl = `http://127.0.0.1:${port}`

function startServer() {
  const nextBin = path.join(rootDir, 'node_modules', '.bin', 'next')
  const child = spawn(nextBin, ['start', '-p', String(port)], {
    cwd: rootDir,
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

  return { stop, getStderr: () => stderr }
}

async function waitForServer(timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(baseUrl)
      if (res.status < 500) {
        return
      }
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200))
      continue
    }
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  throw new Error(`Next.js 16.5.0 did not start at ${baseUrl} within ${timeoutMs}ms`)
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

const server = startServer()

try {
  await waitForServer()

  await check('Visual overview renders all 8 labs from topics.json', async () => {
    const res = await fetch(baseUrl)
    assert(res.status === 200, `/ returned ${res.status}`)
    const html = await res.text()
    for (const topic of catalog.topics) {
      assert(html.includes(topic.title), `/ missing topic title "${topic.title}"`)
    }
    return `verified ${catalog.topics.length} visual labs`
  })

  await check('All 8 interactive lab routes return HTTP 200 with flow and diff UI', async () => {
    for (const topic of catalog.topics) {
      const res = await fetch(`${baseUrl}${topic.route}`)
      assert(res.status === 200, `${topic.route} returned ${res.status}`)
      const html = await res.text()
      assert(html.includes('Mental model'), `${topic.route} missing FlowCompare`)
      assert(html.includes('Code comparison'), `${topic.route} missing CodeCompare`)
    }
    return '8/8 lab routes rendered cleanly'
  })

  await check('Async request APIs resolve dynamic params and searchParams', async () => {
    const html = await fetch(`${baseUrl}/examples/async-request-apis/demo-item?view=detailed`).then(
      (r) => r.text()
    )
    assert(html.includes('demo-item') && html.includes('detailed'), 'Missing param/query values')
    assert(html.includes('data-next-version="16.5.0"'), 'Missing version marker')
    return 'params and searchParams resolved'
  })

  await check('GET /api/time is uncached by default in Next.js 16.5.0', async () => {
    const first = await fetch(`${baseUrl}/api/time`).then((r) => r.json())
    await new Promise((resolve) => setTimeout(resolve, 40))
    const second = await fetch(`${baseUrl}/api/time`).then((r) => r.json())
    assert(first.nonce !== second.nonce, `Expected fresh nonces, got ${first.nonce}`)
    return `fresh nonces ${first.nonce} -> ${second.nonce}`
  })

  await check('proxy.ts injects Node.js headers and handles /legacy-redirect', async () => {
    const [pageRes, redirectRes] = await Promise.all([
      fetch(`${baseUrl}/examples/proxy-vs-middleware`),
      fetch(`${baseUrl}/legacy-redirect`, { redirect: 'manual' }),
    ])
    assert(
      pageRes.headers.get('x-handled-by') === 'next16-proxy',
      `Unexpected x-handled-by: ${pageRes.headers.get('x-handled-by')}`
    )
    assert(
      pageRes.headers.get('x-runtime-model') === 'nodejs-only',
      `Unexpected x-runtime-model: ${pageRes.headers.get('x-runtime-model')}`
    )
    assert(
      redirectRes.status === 307 &&
        (redirectRes.headers.get('location') ?? '').includes('/examples/proxy-vs-middleware?from=legacy'),
      `Unexpected redirect: ${redirectRes.status}`
    )
    return 'proxy.ts headers and 307 redirect verified'
  })

  await check('after() records post-response audit events via /api/after-demo', async () => {
    const res = await fetch(`${baseUrl}/api/after-demo`).then((r) => r.json())
    assert(res.mode === 'non-blocking-after' && res.scheduled === true, 'Unexpected payload')
    let events = []
    for (let attempt = 0; attempt < 10; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 60))
      const logRes = await fetch(`${baseUrl}/api/after-demo?read=1`).then((r) => r.json())
      if (Array.isArray(logRes.events) && logRes.events.length > 0) {
        events = logRes.events
        break
      }
    }
    assert(events.length > 0, 'Expected after() callback to record an event')
    return `${events.length} post-response event(s) recorded`
  })

  await check('Auth interrupts return 401/403 API codes and streamed UI boundaries', async () => {
    const [g, m, a, unauthHtml, forbidHtml] = await Promise.all([
      fetch(`${baseUrl}/api/auth-check?role=guest`),
      fetch(`${baseUrl}/api/auth-check?role=member`),
      fetch(`${baseUrl}/api/auth-check?role=admin`),
      fetch(`${baseUrl}/examples/auth-interrupts?role=guest`).then((r) => r.text()),
      fetch(`${baseUrl}/examples/auth-interrupts?role=member`).then((r) => r.text()),
    ])
    assert(g.status === 401 && m.status === 403 && a.status === 200, `Statuses: ${g.status}/${m.status}/${a.status}`)
    assert(
      unauthHtml.includes('NEXT_HTTP_ERROR_FALLBACK;401') &&
        unauthHtml.includes('Authentication Required') &&
        unauthHtml.includes('noindex'),
      'Missing unauthorized.tsx boundary or noindex'
    )
    assert(
      forbidHtml.includes('NEXT_HTTP_ERROR_FALLBACK;403') &&
        forbidHtml.includes('Insufficient Permissions') &&
        forbidHtml.includes('noindex'),
      'Missing forbidden.tsx boundary or noindex'
    )
    return '401/403 API statuses and streamed boundaries verified'
  })

  await check('Static navigation guide with ensureStatic returns HTTP 200', async () => {
    const res = await fetch(`${baseUrl}/examples/navigation/static-guide`)
    assert(res.status === 200, `static-guide returned ${res.status}`)
    const html = await res.text()
    assert(html.includes('data-ensure-static="navigation"'), 'Missing ensureStatic marker')
    return 'ensureStatic route verified'
  })
} finally {
  server.stop()
}

let failures = 0
for (const result of results) {
  console.log(`[${result.passed ? 'PASS' : 'FAIL'}] ${result.name} (${result.detail})`)
  if (!result.passed) {
    failures += 1
  }
}

if (failures > 0) {
  const err = server.getStderr().trim()
  if (err) console.error('\nNext.js stderr:\n', err)
  process.exit(1)
}
