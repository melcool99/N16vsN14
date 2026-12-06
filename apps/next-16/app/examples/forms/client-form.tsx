'use client'

import { useActionState, useState } from 'react'
import { submitFeedback, type FeedbackState } from './actions'

const initialState: FeedbackState = {
  status: 'idle',
  message: 'No submission yet.',
  count: 0,
  submittedAt: null,
}

export function ClientFormSection() {
  const [clientClicks, setClientClicks] = useState(0)
  const [state, formAction, isPending] = useActionState(submitFeedback, initialState)

  return (
    <div className="stack">
      <section className="card">
        <h2>Client State Preservation Check</h2>
        <p className="muted">
          Increment this counter, then submit the <code>&lt;Form&gt;</code> search above. Because{' '}
          <code>next/form</code> performs client-side navigation instead of a full document reload,
          this client state stays intact.
        </p>
        <div className="row">
          <button
            type="button"
            className="btn"
            onClick={() => setClientClicks((current) => current + 1)}
          >
            Increment local counter ({clientClicks})
          </button>
        </div>
      </section>

      <section className="card">
        <div className="row">
          <span className="badge badge-ok">React 19 useActionState</span>
          <span className="muted">Built-in isPending flag</span>
        </div>
        <h2>Mutation Form with useActionState</h2>
        <form action={formAction} className="row">
          <input
            type="text"
            name="note"
            placeholder="Write a short note"
            className="input"
            disabled={isPending}
          />
          <button type="submit" className="btn btn-primary" disabled={isPending}>
            {isPending ? 'Saving...' : 'Submit note'}
          </button>
        </form>
        <div className="muted" data-action-status={state.status}>
          <strong>Status:</strong> {state.status} · {state.message} (submissions: {state.count}
          {state.submittedAt ? `, last at ${state.submittedAt}` : ''})
        </div>
      </section>
    </div>
  )
}
