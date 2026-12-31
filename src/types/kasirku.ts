/**
 * Definisi Type & Interface TypeScript untuk Aplikasi KasirKu (Modul 1 & Modul 3)
 */

export type PaymentMethod = 'TUNAI' | 'QRIS';

export type TabRoute = 'KASIR' | 'MENU' | 'SHIFT' | 'PRESENSI' | 'RIWAYAT' | 'INFO';

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  price: number;
  cost?: number;
  stock: number;
  isAvailable: boolean;
  description?: string;
}

export interface ExternalProductItem {
  id: number;
  title: string;
  price: number;
  category: string;
  stock: number;
}

export interface ExternalCatalogResult {
  source: string;
  items: ExternalProductItem[];
  fetchedAt: string;
}

export interface TransactionRecord {
  id: string;
  date: string;
  time: string;
  cashierName: string;
  grandTotal: number;
  paymentMethod: PaymentMethod;
}
