export type CatalogItem = {
  id: string;
  name: string;
  addedAt: string;
};

declare global {
  var next14CatalogItems: CatalogItem[] | undefined;
}

const INITIAL_ITEMS: CatalogItem[] = [
  {
    id: 'cat-1',
    name: 'Route segment revalidate = 60',
    addedAt: '2024-05-01T00:00:00.000Z',
  },
  {
    id: 'cat-2',
    name: 'unstable_cache with tag catalog',
    addedAt: '2024-05-01T00:00:00.000Z',
  },
];

function ensureStore(): CatalogItem[] {
  if (!globalThis.next14CatalogItems) {
    globalThis.next14CatalogItems = [...INITIAL_ITEMS];
  }
  return globalThis.next14CatalogItems;
}

export function getCatalogItems(): CatalogItem[] {
  return [...ensureStore()];
}

export function addCatalogItem(name: string): CatalogItem {
  const store = ensureStore();
  const item: CatalogItem = {
    id: `cat-${store.length + 1}`,
    name,
    addedAt: new Date().toISOString(),
  };
  store.push(item);
  return item;
}
