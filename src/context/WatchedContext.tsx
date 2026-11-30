import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";

type WatchedContextValue = {
  watchedIds: string[];
  isWatched: (id: string) => boolean;
  toggleWatched: (id: string) => void;
};

const WatchedContext = createContext<WatchedContextValue | null>(null);

export function WatchedProvider({ children }: { children: React.ReactNode }) {
  const [watchedIds, setWatchedIds] = useState<string[]>([]);
  const isWatched = (id: string) => watchedIds.includes(id);
  const toggleWatched = (id: string) => {
    let newWatchedIds: string[];
    if (watchedIds.includes(id)) {
      newWatchedIds = watchedIds.filter((watchedId) => watchedId !== id);
    } else {
      newWatchedIds = [...watchedIds, id];
    }
    setWatchedIds(newWatchedIds);
    AsyncStorage.setItem("watched", JSON.stringify(newWatchedIds));
  };

  useEffect(() => {
    const loadWatchedIds = async () => {
      const storedWatchedIds = await AsyncStorage.getItem("watched");
      if (storedWatchedIds !== null) {
        setWatchedIds(JSON.parse(storedWatchedIds));
      }
    };
    loadWatchedIds();
  }, []);

  const value: WatchedContextValue = {
    watchedIds,
    isWatched,
    toggleWatched,
  };

  return (
    <WatchedContext.Provider value={value}>{children}</WatchedContext.Provider>
  );
}

export function useWatched() {
  const ctx = useContext(WatchedContext);
  if (!ctx) {
    throw new Error("useWatched must be used inside WatchedProvider");
  }
  return ctx;
}
