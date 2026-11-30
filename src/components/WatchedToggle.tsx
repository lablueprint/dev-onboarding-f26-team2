import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useWatched } from "@/context/WatchedContext";

type Props = {
  movieId: string;
};

export function WatchedToggle({ movieId }: Props) {
  const context = useWatched();

  return (
    <View style={styles.container}>
      <Pressable onPress={() => context.toggleWatched(movieId)}>
        <ThemedText type="small" themeColor="textSecondary">
          {context.isWatched(movieId) ? "✓ Watched" : "Mark as watched"}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.three,
  },
});
