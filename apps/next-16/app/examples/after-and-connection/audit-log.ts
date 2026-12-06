export interface AuditEvent {
  id: number
  source: 'page' | 'api'
  path: string
  userAgent: string
  recordedAt: string
}

interface AuditStore {
  nextId: number
  events: AuditEvent[]
}

const MAX_EVENTS = 25

const globalForAudit = globalThis as typeof globalThis & {
  __next16AfterAuditStore?: AuditStore
}

function getStore(): AuditStore {
  if (!globalForAudit.__next16AfterAuditStore) {
    globalForAudit.__next16AfterAuditStore = {
      nextId: 1,
      events: [],
    }
  }
  return globalForAudit.__next16AfterAuditStore
}

export function recordAuditEvent(input: Omit<AuditEvent, 'id' | 'recordedAt'>): AuditEvent {
  const store = getStore()
  const event: AuditEvent = {
    id: store.nextId,
    source: input.source,
    path: input.path,
    userAgent: input.userAgent,
    recordedAt: new Date().toISOString(),
  }
  store.nextId += 1
  store.events = [event, ...store.events].slice(0, MAX_EVENTS)
  return event
}

export function getAuditEvents(): AuditEvent[] {
  return [...getStore().events]
}
