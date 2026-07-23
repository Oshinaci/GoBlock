import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';

interface AuthStore {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isOnboarded: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setOnboarded: (onboarded: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isLoading: true,
      isAuthenticated: false,
      isOnboarded: false,

      setUser: (user) =>
        set({
          user,
          isAuthenticated: Boolean(user),
          isLoading: false,
        }),

      setLoading: (isLoading) => set({ isLoading }),

      setOnboarded: (isOnboarded) => set({ isOnboarded }),

      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
          isOnboarded: false,
          isLoading: false,
        }),
    }),
    {
      name: 'goblock-auth',
      partialize: (state) => ({
        isOnboarded: state.isOnboarded,
        user: state.user,
      }),
    }
  )
);
