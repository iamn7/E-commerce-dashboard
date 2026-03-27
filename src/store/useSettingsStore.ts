import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Settings } from '../types';

interface SettingsState {
  settings: Settings;
  updateSettings: (updated: Partial<Settings>) => void;
}

const defaultSettings: Settings = {
  shopName: 'AURUM ADMIN',
  gstNumber: 'GSTIN123456789',
  address: '123 Business Avenue, Tech Hub, 100001',
  theme: 'dark',
  primaryColor: 'blue',
  defaultGstRate: 18,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      updateSettings: (updated) => set((state) => ({
        settings: { ...state.settings, ...updated }
      })),
    }),
    { name: 'aurum-settings-store' }
  )
);
