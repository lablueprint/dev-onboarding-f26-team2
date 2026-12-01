import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { REVIEWS } from '@/data/reviews';
import type { Review } from '@/types/review';

export type ReviewDraft = Pick<Review, 'author' | 'rating' | 'text'>;

// Keep read-modify-write operations ordered even when a movie screen remounts.
const pendingWrites = new Map<string, Promise<Review[]>>();

function isStoredReview(value: unknown): value is Review {
  return typeof value === 'object' && value !== null
    && 'id' in value && typeof value.id === 'string' && value.id.startsWith('local-')
    && 'movieId' in value && typeof value.movieId === 'string'
    && 'author' in value && typeof value.author === 'string'
    && 'rating' in value && typeof value.rating === 'number'
    && Number.isInteger(value.rating) && value.rating >= 1 && value.rating <= 5
    && 'text' in value && typeof value.text === 'string'
    && 'createdAt' in value && typeof value.createdAt === 'string'
    && Number.isFinite(Date.parse(value.createdAt));
}

async function readReviews(key: string, movieId: string): Promise<Review[]> {
  const raw = await AsyncStorage.getItem(key);
  if (raw === null) return [];

  const stored: unknown = JSON.parse(raw);
  if (!Array.isArray(stored)) throw new Error('Invalid saved reviews');
  const reviews: Review[] = [];
  for (const review of stored) {
    if (!isStoredReview(review) || review.movieId !== movieId) {
      throw new Error('Invalid saved review');
    }
    reviews.push(review);
  }
  return reviews;
}

export function useReviews(movieId: string) {
  const key = `reviews:${movieId}`;
  const [local, setLocal] = useState<{ movieId: string; reviews: Review[] }>({ movieId, reviews: [] });
  if (local.movieId !== movieId) {
    setLocal({ movieId, reviews: [] });
  }

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        await pendingWrites.get(key)?.catch(() => undefined);
        const reviews = await readReviews(key, movieId);
        if (active) setLocal({ movieId, reviews });
      } catch (error) {
        if (active) console.warn(`Could not load reviews for movie ${movieId}`, error);
      }
    }

    void load();
    return () => { active = false; };
  }, [key, movieId]);

  async function updateReviews(update: (current: Review[]) => Review[]) {
    const pending = pendingWrites.get(key);
    const write = (async () => {
      await pending?.catch(() => undefined);
      const updated = update(await readReviews(key, movieId));
      await AsyncStorage.setItem(key, JSON.stringify(updated));
      return updated;
    })();
    pendingWrites.set(key, write);

    try {
      const reviews = await write;
      setLocal((current) => current.movieId === movieId ? { movieId, reviews } : current);
    } finally {
      if (pendingWrites.get(key) === write) pendingWrites.delete(key);
    }
  }

  function addReview(draft: ReviewDraft) {
    const now = new Date();
    const review: Review = {
      ...draft,
      id: `local-${now.getTime()}-${Math.random().toString(36).slice(2)}`,
      movieId,
      createdAt: now.toISOString(),
    };
    return updateReviews((current) => [review, ...current]);
  }

  function deleteReview(id: string) {
    return updateReviews((current) => current.filter((review) => review.id !== id));
  }

  return {
    reviews: [
      ...(local.movieId === movieId ? local.reviews.map((review) => ({ ...review, isOwn: true })) : []),
      ...REVIEWS.filter((review) => review.movieId === movieId).map((review) => ({ ...review, isOwn: false })),
    ],
    addReview,
    deleteReview,
  };
}
