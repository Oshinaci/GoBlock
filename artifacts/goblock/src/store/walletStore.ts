import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Wallet } from '@/types';

interface WalletStore {
  wallets: Wallet[];
  activeWalletId: string | null;
  activeNetworkId: string;
  isLoading: boolean;
  addWallet: (wallet: Wallet) => void;
  removeWallet: (id: string) => void;
  updateWallet: (id: string, updates: Partial<Wallet>) => void;
  setActiveWallet: (id: string) => void;
  setActiveNetwork: (networkId: string) => void;
  setLoading: (loading: boolean) => void;
  clearWallets: () => void;
}

export const useWalletStore = create<WalletStore>()(
  persist(
    (set, get) => ({
      wallets: [],
      activeWalletId: null,
      activeNetworkId: 'ethereum',
      isLoading: false,

      addWallet: (wallet) =>
        set((state) => ({
          wallets: [...state.wallets, wallet],
          activeWalletId: state.activeWalletId ?? wallet.id,
        })),

      removeWallet: (id) =>
        set((state) => {
          const remaining = state.wallets.filter((w) => w.id !== id);
          return {
            wallets: remaining,
            activeWalletId:
              state.activeWalletId === id
                ? (remaining[0]?.id ?? null)
                : state.activeWalletId,
          };
        }),

      updateWallet: (id, updates) =>
        set((state) => ({
          wallets: state.wallets.map((w) =>
            w.id === id ? { ...w, ...updates } : w
          ),
        })),

      setActiveWallet: (id) => {
        const { wallets } = get();
        const wallet = wallets.find((w) => w.id === id);
        if (wallet) {
          set({
            activeWalletId: id,
            wallets: wallets.map((w) => ({ ...w, isActive: w.id === id })),
          });
        }
      },

      setActiveNetwork: (activeNetworkId) => set({ activeNetworkId }),

      setLoading: (isLoading) => set({ isLoading }),

      clearWallets: () =>
        set({ wallets: [], activeWalletId: null }),
    }),
    {
      name: 'goblock-wallets',
    }
  )
);

// Selector helpers
export const selectActiveWallet = (state: WalletStore) =>
  state.wallets.find((w) => w.id === state.activeWalletId) ?? null;
