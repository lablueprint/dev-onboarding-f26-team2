import { StyleSheet, View } from 'react-native';

import { MovieList } from '@/components/MovieList';
import { useWatchlist } from '@/context/WatchlistContext';
import { useMovies } from '@/hooks/useMovies';

export default function WatchlistScreen() {
  const { movies, loading, refetch } = useMovies();
  const { watchlistIds } = useWatchlist();

  // Keep only the movies whose id is in the saved list.
  const savedMovies = movies.filter((movie) => watchlistIds.includes(movie.id));

  return (
    <View style={styles.container}>
      <MovieList
        movies={savedMovies}
        refreshing={loading}
        onRefresh={refetch}
        emptyMessage="Nothing saved yet"
      />
    </View>
  );  
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
