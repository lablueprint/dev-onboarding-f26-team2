import type { Movie, NewMovie } from '@/types/movie';

// Talks to the movie API (see server/). Only used when EXPO_PUBLIC_API_URL is set.
export const API_URL = process.env.EXPO_PUBLIC_API_URL;

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  if (!API_URL) {
    throw new Error('EXPO_PUBLIC_API_URL is not set');
  }

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  if (!response.ok) {
    // The server sends { error } for 400/404. Fall back to the status if the body isn't JSON.
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (data && typeof data.error === 'string') message = data.error;
    } catch {}
    throw new ApiError(message, response.status);
  }

  return response.json();
}

export function apiGetMovies(): Promise<Movie[]> {
  return request<Movie[]>('/movies');
}

// Returns null when the movie doesn't exist.
export async function apiGetMovie(id: string): Promise<Movie | null> {
  try {
    return await request<Movie>(`/movies/${encodeURIComponent(id)}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export function apiCreateMovie(input: NewMovie): Promise<Movie> {
  return request<Movie>('/movies', { method: 'POST', body: input });
}

export function apiUpdateMovie(id: string, input: NewMovie): Promise<Movie> {
  return request<Movie>(`/movies/${encodeURIComponent(id)}`, { method: 'PUT', body: input });
}
