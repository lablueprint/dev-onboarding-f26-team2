import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useWatchlist } from '@/context/WatchlistContext';
import { useTheme } from '@/hooks/use-theme';
import type { Movie } from '@/types/movie';

type Props = {
  movie: Movie;
};

export function MovieCard({ movie }: Props) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const saved = isInWatchlist(movie.id);

  return (
    <Pressable
      onPress={() => router.push(`/movie/${movie.id}`)}
      style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
      {/* This View lets the button sit on top of the poster */}
      <View>
        <Image source={movie.posterUrl} style={styles.poster} contentFit="cover" />
        <Pressable
          onPress={() => toggleWatchlist(movie.id)}
          hitSlop={8}
          accessibilityLabel={saved ? 'Remove from watchlist' : 'Add to watchlist'}
          style={styles.watchlistButton}>
          <Text style={styles.watchlistIcon}>{saved ? '✅' : '➕'}</Text>
        </Pressable>
      </View>
      <View style={styles.info}>
        <ThemedText type="smallBold">{movie.title}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {movie.genre} · {movie.year}
        </ThemedText>
        <ThemedText type="small">⭐ {movie.rating}</ThemedText>

        {expanded && <ThemedText type="small">{movie.synopsis}</ThemedText>}

        <Pressable onPress={() => setExpanded(!expanded)} hitSlop={8}>
          <ThemedText type="linkPrimary">{expanded ? 'Show less' : 'Show more'}</ThemedText>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: Spacing.three,
    marginBottom: Spacing.three,
  },
  poster: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  watchlistButton: {
    position: 'absolute',
    top: Spacing.two,
    right: Spacing.two,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  watchlistIcon: {
    fontSize: 18,
  },
  info: {
    marginTop: Spacing.two,
    gap: Spacing.one,
  },
});
