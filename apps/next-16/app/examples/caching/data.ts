import { cacheLife, cacheTag } from 'next/cache'

export interface CatalogItem {
  id: number
  label: string
  addedAt: string
}

export interface CatalogSnapshot {
  revision: number
  generatedAt: string
  items: CatalogItem[]
}

const catalogStore: { revision: number; items: CatalogItem[] } = {
  revision: 1,
  items: [
    { id: 1, label: 'use cache directive', addedAt: '2026-01-01T00:00:00.000Z' },
    { id: 2, label: 'cacheLife("minutes")', addedAt: '2026-01-01T00:00:00.000Z' },
    { id: 3, label: 'cacheTag("catalog")', addedAt: '2026-01-01T00:00:00.000Z' },
  ],
}

export function mutateCatalog(label: string): CatalogItem {
  catalogStore.revision += 1
  const entry: CatalogItem = {
    id: catalogStore.items.length + 1,
    label,
    addedAt: new Date().toISOString(),
  }
  catalogStore.items = [...catalogStore.items, entry]
  return entry
}

export async function getCachedCatalog(): Promise<CatalogSnapshot> {
  'use cache'
  cacheLife('minutes')
  cacheTag('catalog')

  return {
    revision: catalogStore.revision,
    generatedAt: new Date().toISOString(),
    items: catalogStore.items.map((item) => ({ ...item })),
  }
}
