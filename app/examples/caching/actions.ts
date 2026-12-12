'use server'

import { refresh, revalidateTag, updateTag } from 'next/cache'
import { mutateCatalog } from './data'

export async function addItemImmediate(formData: FormData): Promise<void> {
  const rawLabel = formData.get('label')
  const label =
    typeof rawLabel === 'string' && rawLabel.trim().length > 0
      ? rawLabel.trim()
      : 'Immediate item via updateTag()'

  mutateCatalog(label)
  updateTag('catalog')
}

export async function revalidateCatalogStale(): Promise<void> {
  mutateCatalog('Background-revalidated item via revalidateTag("catalog", "max")')
  revalidateTag('catalog', 'max')
}

export async function refreshDynamicOnly(): Promise<void> {
  refresh()
}
