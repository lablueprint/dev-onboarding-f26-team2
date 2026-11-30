import { MOVIES } from '@/data/movies';
import {
  API_URL,
  apiCreateMovie,
  apiGetMovie,
  apiGetMovies,
  apiUpdateMovie,
} from '@/services/api';
import type { Movie, NewMovie } from '@/types/movie';

// Data layer for the whole app. When EXPO_PUBLIC_API_URL is set, it talks to the movie API
// (see server/). Otherwise it falls back to mock data stored in memory, which resets when the
// app reloads. The function signatures are the same either way.

let movies: Movie[] = [...MOVIES];

const fakeDelay = () => new Promise((resolve) => setTimeout(resolve, 300));

export async function getMovies(): Promise<Movie[]> {
  if (API_URL) return apiGetMovies();

  await fakeDelay();
  return [...movies];
}

export async function getMovieById(id: string): Promise<Movie | null> {
  if (API_URL) return apiGetMovie(id);

  await fakeDelay();
  return movies.find((m) => m.id === id) ?? null;
}

export async function addMovie(input: NewMovie): Promise<Movie> {
  if (API_URL) return apiCreateMovie(input);

  await fakeDelay();
  const movie: Movie = { ...input, id: String(Date.now()), rating: 0 };
  movies = [movie, ...movies];
  return movie;
}

export async function updateMovie(id: string, input: NewMovie): Promise<Movie> {
  if (API_URL) return apiUpdateMovie(id, input);

  await fakeDelay();
  const existing = movies.find((m) => m.id === id);
  if (!existing) {
    throw new Error('Movie not found');
  }
  const updated: Movie = { ...input, id: existing.id, rating: existing.rating };
  movies = movies.map((m) => (m.id === id ? updated : m));
  return updated;
}
