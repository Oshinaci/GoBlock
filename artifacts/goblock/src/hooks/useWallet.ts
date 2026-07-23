import { useWalletStore, selectActiveWallet } from '@/store/walletStore';
import type { Wallet } from '@/types';

export function useWallet() {
  const store = useWalletStore();
  const activeWallet = selectActiveWallet(store);

  return {
    wallets: store.wallets,
    activeWallet,
    activeWalletId: store.activeWalletId,
    activeNetworkId: store.activeNetworkId,
    isLoading: store.isLoading,
    addWallet: store.addWallet,
    removeWallet: store.removeWallet,
    updateWallet: store.updateWallet,
    setActiveWallet: store.setActiveWallet,
    setActiveNetwork: store.setActiveNetwork,
    hasWallets: store.wallets.length > 0,
  };
}

export function useActiveWallet(): Wallet | null {
  return useWalletStore(selectActiveWallet);
}
