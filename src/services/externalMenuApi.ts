/**
 * ExternalMenuApi (Modul 3: Asynchronous Programming & API Call)
 * Mendemonstrasikan fetch dari endpoint eksternal ke dalam Object dengan Interface TypeScript,
 * menggunakan custom async function, serta Promise chaining (.then, Promise.resolve, Promise.reject).
 */

import { ExternalCatalogResult, ExternalProductItem } from '../types/kasirku';

const EXTERNAL_CATALOG_ENDPOINT = 'https://dummyjson.com/products?limit=5';

/**
 * Mengambil referensi katalog dari endpoint eksternal menggunakan .then(),
 * Promise.resolve(), dan Promise.reject() serta memetakan ke interface ExternalCatalogResult.
 */
export function fetchExternalCatalogWithPromise(
  endpointUrl: string = EXTERNAL_CATALOG_ENDPOINT
): Promise<ExternalCatalogResult> {
  if (!endpointUrl || !endpointUrl.startsWith('https://')) {
    return Promise.reject(new Error('Endpoint eksternal harus menggunakan HTTPS yang valid.'));
  }

  return fetch(endpointUrl)
    .then((response) => {
      if (!response.ok) {
        return Promise.reject(new Error(`HTTP ${response.status}: Gagal mengambil data eksternal.`));
      }
      return response.json();
    })
    .then((json) => {
      if (!json || !Array.isArray(json.products)) {
        return Promise.reject(new Error('Format JSON endpoint eksternal tidak sesuai.'));
      }

      const mappedItems: ExternalProductItem[] = json.products.map((item: any) => ({
        id: Number(item.id),
        title: String(item.title || 'Produk'),
        price: Number(item.price || 0),
        category: String(item.category || 'Umum'),
        stock: Number(item.stock || 0),
      }));

      return Promise.resolve({
        source: endpointUrl,
        items: mappedItems,
        fetchedAt: new Date().toISOString(),
      });
    });
}

/**
 * Custom async wrapper untuk dipanggil dengan async/await.
 */
export async function syncExternalCatalogReference(): Promise<ExternalCatalogResult> {
  return await fetchExternalCatalogWithPromise(EXTERNAL_CATALOG_ENDPOINT);
}
