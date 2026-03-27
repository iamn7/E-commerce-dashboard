import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { InvoiceItem, Invoice, Customer } from '../types';

interface BillingState {
  currentCustomer: Partial<Customer> | null;
  currentItems: InvoiceItem[];
  gstRate: number;
  discount: number;
  invoices: Invoice[];
  setCurrentCustomer: (customer: Partial<Customer>) => void;
  addItem: (item: InvoiceItem) => void;
  updateItem: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  setGstRate: (rate: number) => void;
  setDiscount: (discount: number) => void;
  clearCurrentInvoice: () => void;
  saveInvoice: (invoice: Invoice) => void;
}

export const useBillingStore = create<BillingState>()(
  persist(
    (set) => ({
      currentCustomer: null,
      currentItems: [],
      gstRate: 18,
      discount: 0,
      invoices: [],
      setCurrentCustomer: (customer) => set({ currentCustomer: customer }),
      addItem: (item) => set((state) => ({ currentItems: [...state.currentItems, item] })),
      updateItem: (id, quantity) => set((state) => ({
        currentItems: state.currentItems.map(i => i.id === id ? { ...i, quantity, total: i.price * quantity } : i)
      })),
      removeItem: (id) => set((state) => ({
        currentItems: state.currentItems.filter(i => i.id !== id)
      })),
      setGstRate: (rate) => set({ gstRate: rate }),
      setDiscount: (discount) => set({ discount }),
      clearCurrentInvoice: () => set({ currentCustomer: null, currentItems: [], discount: 0 }),
      saveInvoice: (invoice) => set((state) => ({ invoices: [invoice, ...state.invoices] }))
    }),
    { name: 'aurum-billing-store' }
  )
);
