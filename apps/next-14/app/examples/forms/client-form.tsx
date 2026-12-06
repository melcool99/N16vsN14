'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { saveNote, type NoteFormState } from './actions';

const INITIAL_STATE: NoteFormState = {
  notes: [],
  error: null,
  lastSaved: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Saving...' : 'Save note'}
    </button>
  );
}

export function ClientNoteForm() {
  const [state, formAction] = useFormState(saveNote, INITIAL_STATE);

  return (
    <section className="card">
      <h2>Server Action with React 18 useFormState and useFormStatus</h2>
      <p className="muted">
        In React 18.3.1, form state comes from{' '}
        <code>useFormState</code> in <code>react-dom</code>, and pending state
        requires a child component calling <code>useFormStatus()</code>.
      </p>

      <form action={formAction} className="form-row">
        <input type="text" name="note" placeholder="Write a note..." />
        <SubmitButton />
      </form>

      {state.error ? (
        <p className="notice notice-error" role="alert">
          {state.error}
        </p>
      ) : null}

      {state.lastSaved ? (
        <p className="notice notice-ok">Saved: {state.lastSaved}</p>
      ) : null}

      {state.notes.length > 0 ? (
        <ul className="clean-list">
          {state.notes.map((entry) => (
            <li key={entry.id}>
              <strong>{entry.text}</strong>{' '}
              <span className="muted">({entry.createdAt})</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">No notes saved yet.</p>
      )}
    </section>
  );
}
