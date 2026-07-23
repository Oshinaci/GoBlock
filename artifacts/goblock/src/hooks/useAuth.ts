import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/authService';

export function useAuth() {
  const { user, isLoading, isAuthenticated, isOnboarded, setUser, setLoading, setOnboarded, logout } =
    useAuthStore();

  return {
    user,
    isLoading,
    isAuthenticated,
    isOnboarded,
    setUser,
    setLoading,
    setOnboarded,
    logout,
  };
}

export function useRequireAuth() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, isLoading, navigate]);

  return { isAuthenticated, isLoading };
}

export function useAuthInit() {
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    setLoading(true);

    // Subscribe to auth state changes
    const { unsubscribe } = authService.onAuthStateChange((user) => {
      setUser(user);
    });

    // Check existing session
    authService.getSession().then(({ user }) => {
      setUser(user);
    });

    return unsubscribe;
  }, [setUser, setLoading]);
}

export function useSignOut() {
  const { logout } = useAuthStore();
  const [, navigate] = useLocation();

  return async () => {
    await authService.signOut();
    logout();
    navigate('/');
  };
}
