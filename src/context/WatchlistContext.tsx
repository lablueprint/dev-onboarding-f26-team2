import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';

type WatchlistContextValue = {
  watchlistIds: string[];
  isInWatchlist: (id: string) => boolean;
  toggleWatchlist: (id: string) => void;
};

// The key our list is saved under on the phone.
const STORAGE_KEY = 'watchlist';

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  // The one shared list of saved movie IDs. Every screen reads this same list.
  const [watchlistIds, setWatchlistIds] = useState<string[]>([]);

  // Load the saved IDs once, when the app starts.
  // The empty [] at the end means "only run this the first time".
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved) {
          setWatchlistIds(JSON.parse(saved));
        }
      })
      .catch((e) => console.warn('Could not load watchlist', e));
  }, []);

  function isInWatchlist(id: string) {
    return watchlistIds.includes(id);
  }

  function toggleWatchlist(id: string) {
    // Build a brand new array instead of changing the old one (no .push()).
    const next = isInWatchlist(id)
      ? watchlistIds.filter((savedId) => savedId !== id) // remove it
      : [...watchlistIds, id]; // add it

    setWatchlistIds(next);
    // Save the new list so it is still there after the app restarts.
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch((e) =>
      console.warn('Could not save watchlist', e)
    );
  }

  const value: WatchlistContextValue = {
    watchlistIds,
    isInWatchlist,
    toggleWatchlist,
  };

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist() {
  const ctx = useContext(WatchlistContext);
  if (!ctx) {
    throw new Error('useWatchlist must be used inside WatchlistProvider');
  }
  return ctx;
}
