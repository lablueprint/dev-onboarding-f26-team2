import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'myRatings';

export function useMyRating(movieId: string) {
  const [rating, setRatingState] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const all = raw ? JSON.parse(raw) : {};
      if (!cancelled) {
        setRatingState(all[movieId] ?? 0);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [movieId]);

  const setRating = async (value: number) => {
    setRatingState(value);

    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const all = raw ? JSON.parse(raw) : {};
    all[movieId] = value;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  };

  return { rating, setRating };
}