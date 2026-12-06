'use server';

export type NoteEntry = {
  id: string;
  text: string;
  createdAt: string;
};

export type NoteFormState = {
  notes: NoteEntry[];
  error: string | null;
  lastSaved: string | null;
};

export async function saveNote(
  prevState: NoteFormState,
  formData: FormData,
): Promise<NoteFormState> {
  const rawNote = formData.get('note');
  const text = typeof rawNote === 'string' ? rawNote.trim() : '';

  if (!text) {
    return {
      ...prevState,
      error: 'Enter a note before submitting.',
    };
  }

  const entry: NoteEntry = {
    id: `note-${prevState.notes.length + 1}`,
    text,
    createdAt: new Date().toISOString(),
  };

  return {
    notes: [...prevState.notes, entry],
    error: null,
    lastSaved: entry.text,
  };
}
