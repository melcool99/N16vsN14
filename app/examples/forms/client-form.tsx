'use client'

import { useActionState, useState } from 'react'
import { submitFeedback, type FeedbackState } from './actions'

const initialState: FeedbackState = {
  status: 'idle',
  message: '',
  count: 0,
  submittedAt: null,
}

export function ClientFormsPlayground() {
  const [counter, setCounter] = useState(0)
  const [state, formAction, isPending] = useActionState(submitFeedback, initialState)

  return (
    <div className="stack">
      <div className="kv-grid">
        <div className="kv-card">
          <span className="kv-label">Client state probe</span>
          <div className="row">
            <span className="kv-val">Counter: {counter}</span>
            <button
              type="button"
              className="btn"
              onClick={() => setCounter((n) => n + 1)}
            >
              +1
            </button>
          </div>
          <span className="muted">
            Click +1, then submit the search bar above. Next 16 &lt;Form&gt; keeps this count alive.
          </span>
        </div>

        <div className="kv-card">
          <span className="kv-label">React 19 useActionState</span>
          <form action={formAction} className="row">
            <input
              type="text"
              name="note"
              placeholder="Save a server note..."
              className="input"
              required
            />
            <button type="submit" className="btn btn-primary" disabled={isPending}>
              {isPending ? 'Saving...' : 'Save note'}
            </button>
          </form>
          {state.status === 'error' ? (
            <span className="badge badge-danger">{state.message}</span>
          ) : null}
          {state.status === 'saved' ? (
            <span className="badge badge-ok">
              #{state.count} · {state.message}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  )
}
