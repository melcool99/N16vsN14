'use server'

export interface FeedbackState {
  status: 'idle' | 'error' | 'saved'
  message: string
  count: number
  submittedAt: string | null
}

export async function submitFeedback(
  previousState: FeedbackState,
  formData: FormData,
): Promise<FeedbackState> {
  const rawNote = formData.get('note')
  const note = typeof rawNote === 'string' ? rawNote.trim() : ''

  if (note.length === 0) {
    return {
      status: 'error',
      message: 'Please enter a note before submitting.',
      count: previousState.count,
      submittedAt: previousState.submittedAt,
    }
  }

  return {
    status: 'saved',
    message: `Saved note: "${note}"`,
    count: previousState.count + 1,
    submittedAt: new Date().toISOString(),
  }
}
