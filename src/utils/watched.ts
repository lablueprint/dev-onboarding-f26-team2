import type { Movie, WatchedFilter } from "@/types/movie";

export function filterByWatched(
  movies: Movie[],
  filter: WatchedFilter,
  watchedIds: string[],
): Movie[] {
  if (filter === "watched") {
    return movies.filter((movie) => watchedIds.includes(movie.id));
  }

  if (filter === "unwatched") {
    return movies.filter((movie) => !watchedIds.includes(movie.id));
  }

  return movies;
}
