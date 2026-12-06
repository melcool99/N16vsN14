'use client'

import { useLinkStatus } from 'next/link'

export function LinkIndicator() {
  const { pending } = useLinkStatus()

  return (
    <span className="link-status" aria-live="polite" data-link-pending={pending ? 'true' : 'false'}>
      {pending ? 'Navigating...' : null}
    </span>
  )
}
