import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '../types';

interface InventoryState {
  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updated: Partial<Product>) => void;
  removeProduct: (id: string) => void;
}

export const useInventoryStore = create<InventoryState>()(
  persist(
    (set) => ({
      products: [
        { id: 'prod-1', name: 'Wireless Mouse', category: 'Electronics', price: 29.99, stock: 150, barcode: '12345' },
        { id: 'prod-2', name: 'Mechanical Keyboard', category: 'Electronics', price: 99.99, stock: 45, barcode: '67890' }
      ],
      addProduct: (product) => set((state) => ({ products: [...state.products, product] })),
      updateProduct: (id, updated) => set((state) => ({
        products: state.products.map(p => p.id === id ? { ...p, ...updated } : p)
      })),
      removeProduct: (id) => set((state) => ({
        products: state.products.filter(p => p.id !== id)
      }))
    }),
    { name: 'aurum-inventory-store' }
  )
);
