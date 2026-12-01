import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { MovieForm } from "@/components/MovieForm";
import { Spacing } from "@/constants/theme";
import { useMovie } from "@/hooks/useMovie";
import { updateMovie } from "@/services/movies";
// TODO(Isaiah, Sprint 2): reuse <MovieForm /> to edit an existing movie
export default function EditMovieScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { movie, loading, error } = useMovie(id);
  if (loading) return <Text>Loading...</Text>;
  if (error) return <Text>Could not load this movie</Text>;
  if (!movie) return <Text>Movie not found</Text>;
  return (
    <View style={styles.container}>
      <MovieForm
        initialValues={movie}
        submitLabel="Save Changes"
        onSubmit={async (values) => {
          await updateMovie(id, values);
          router.back();
        }}
        onCancel={() => router.back()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.three,
  },
});
