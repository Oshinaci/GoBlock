import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WatchlistStore {
  tokenIds: string[];
  addToken: (id: string) => void;
  removeToken: (id: string) => void;
  isWatched: (id: string) => boolean;
  toggle: (id: string) => void;
}

export const useWatchlistStore = create<WatchlistStore>()(
  persist(
    (set, get) => ({
      tokenIds: [],

      addToken: (id) =>
        set((state) => ({
          tokenIds: state.tokenIds.includes(id)
            ? state.tokenIds
            : [...state.tokenIds, id],
        })),

      removeToken: (id) =>
        set((state) => ({
          tokenIds: state.tokenIds.filter((t) => t !== id),
        })),

      isWatched: (id) => get().tokenIds.includes(id),

      toggle: (id) => {
        const { isWatched, addToken, removeToken } = get();
        isWatched(id) ? removeToken(id) : addToken(id);
      },
    }),
    {
      name: 'goblock-watchlist',
    }
  )
);
