declare global {
  var next14AuditEvents: string[] | undefined;
}

function ensureAuditLog(): string[] {
  if (!globalThis.next14AuditEvents) {
    globalThis.next14AuditEvents = [];
  }
  return globalThis.next14AuditEvents;
}

export function getAuditEventsCount(): number {
  return ensureAuditLog().length;
}

export async function recordBlockingAuditEvent(): Promise<number> {
  await new Promise<void>((resolve) => setTimeout(resolve, 40));
  const log = ensureAuditLog();
  log.push(new Date().toISOString());
  return log.length;
}
