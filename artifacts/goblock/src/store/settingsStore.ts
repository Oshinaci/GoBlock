import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserSettings, NotificationSettings } from '@/types';

const defaultNotifications: NotificationSettings = {
  priceAlerts: true,
  transactionUpdates: true,
  securityAlerts: true,
  marketNews: false,
  pushEnabled: true,
  emailEnabled: false,
};

const defaultSettings: UserSettings = {
  theme: 'dark',
  language: 'en',
  currency: 'USD',
  notifications: defaultNotifications,
  biometricEnabled: false,
  autoLockTimeout: 5,
  sessionTimeout: 24,
  hideBalances: false,
  defaultNetwork: 'ethereum',
  slippageTolerance: 0.5,
  gasPreference: 'standard',
};

interface SettingsStore extends UserSettings {
  updateSettings: (updates: Partial<UserSettings>) => void;
  updateNotifications: (updates: Partial<NotificationSettings>) => void;
  resetSettings: () => void;
  toggleHideBalances: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaultSettings,

      updateSettings: (updates) => set((state) => ({ ...state, ...updates })),

      updateNotifications: (updates) =>
        set((state) => ({
          notifications: { ...state.notifications, ...updates },
        })),

      resetSettings: () => set(defaultSettings),

      toggleHideBalances: () =>
        set((state) => ({ hideBalances: !state.hideBalances })),
    }),
    {
      name: 'goblock-settings',
    }
  )
);
