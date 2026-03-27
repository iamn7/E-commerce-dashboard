import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Customer } from '../types';

interface CustomerState {
  customers: Customer[];
  addCustomer: (customer: Customer) => void;
  updateCustomer: (id: string, updated: Partial<Customer>) => void;
  removeCustomer: (id: string) => void;
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set) => ({
      customers: [
        {
          id: 'cust-1',
          fullName: 'John Doe',
          mobileNumber: '9876543210',
          email: 'john@example.com',
          city: 'New York',
          state: 'NY',
          country: 'USA'
        }
      ], // Seeded with dummy data for initial preview
      addCustomer: (customer) => set((state) => ({ customers: [...state.customers, customer] })),
      updateCustomer: (id, updated) => set((state) => ({
        customers: state.customers.map(c => c.id === id ? { ...c, ...updated } : c)
      })),
      removeCustomer: (id) => set((state) => ({
        customers: state.customers.filter(c => c.id !== id)
      }))
    }),
    {
      name: 'aurum-customers-store',
    }
  )
);
