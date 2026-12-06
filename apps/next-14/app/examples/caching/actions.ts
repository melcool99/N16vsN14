'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { addCatalogItem } from './catalog-store';

export async function addCatalogEntry(formData: FormData) {
  const rawName = formData.get('name');
  const name = typeof rawName === 'string' ? rawName.trim() : '';

  if (!name) {
    return;
  }

  addCatalogItem(name);
  revalidateTag('catalog');
  revalidatePath('/examples/caching');
}
