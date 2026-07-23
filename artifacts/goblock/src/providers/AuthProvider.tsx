import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useWalletStore } from '@/store/walletStore';
import { authService } from '@/services/authService';
import { walletService } from '@/services/walletService';
import { sessionManager } from '@/lib/storage';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { setUser, setLoading, logout } = useAuthStore();
  const { addWallet, clearWallets, wallets } = useWalletStore();
  // sessionTimeout is in hours from settingsStore, accessed via authStore reference
  // We read it from settingsStore via localStorage to avoid circular deps
  const settingsRaw = localStorage.getItem('goblock-settings');
  const sessionTimeoutHours: number = settingsRaw
    ? (JSON.parse(settingsRaw)?.state?.sessionTimeout ?? 24)
    : 24;

  useEffect(() => {
    setLoading(true);

    // Initialize auth state
    const { unsubscribe } = authService.onAuthStateChange(async (user) => {
      if (user) {
        setUser(user);
        sessionManager.updateActivity();

        // Fetch wallets from Supabase if we don't have any locally
        if (wallets.length === 0) {
          const remoteWallets = await walletService.fetchWallets(user.id);
          remoteWallets.forEach(addWallet);
        }
      } else {
        setUser(null);
        clearWallets();
      }
    });

    authService.getSession().then(({ user }) => {
      setUser(user);
    });

    return unsubscribe;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Session activity tracker
  useEffect(() => {
    const events = ['click', 'keydown', 'mousemove', 'touchstart'];
    const handler = () => sessionManager.updateActivity();
    events.forEach(e => window.addEventListener(e, handler, { passive: true }));

    // Check session timeout every minute
    const interval = setInterval(() => {
      if (sessionManager.isSessionExpired(sessionTimeoutHours)) {
        authService.signOut().then(() => {
          logout();
          clearWallets();
        });
      }
    }, 60_000);

    return () => {
      events.forEach(e => window.removeEventListener(e, handler));
      clearInterval(interval);
    };
  }, [sessionTimeoutHours, logout, clearWallets]);

  return <>{children}</>;
}
