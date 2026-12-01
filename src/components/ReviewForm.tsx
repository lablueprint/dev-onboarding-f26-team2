import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { ReviewDraft } from '@/hooks/useReviews';

const MAX_LENGTH = 500;

type Props = {
  onSubmit: (review: ReviewDraft) => Promise<void>;
  onCancel: () => void;
};

export function ReviewForm({ onSubmit, onCancel }: Props) {
  const theme = useTheme();
  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [validated, setValidated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const author = name.trim();
  const reviewText = text.trim();
  const shortReview = reviewText.length < 10;
  const inputStyle = [styles.input, { color: theme.text, borderColor: theme.backgroundSelected }];

  async function submit() {
    if (submitting) return;
    setValidated(true);
    setSaveError(false);
    if (!author || !rating || shortReview) return;

    setSubmitting(true);
    try {
      await onSubmit({ author, rating, text: reviewText });
    } catch {
      setSaveError(true);
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.form}>
      <ThemedText type="smallBold">Name</ThemedText>
      <TextInput
        accessibilityLabel="Name"
        autoCapitalize="words"
        editable={!submitting}
        style={inputStyle}
        value={name}
        onChangeText={setName}
      />
      {validated && !author && <ThemedText type="small" accessibilityRole="alert">Enter your name.</ThemedText>}

      <ThemedText type="smallBold">Rating</ThemedText>
      <View style={styles.row}>
        {[1, 2, 3, 4, 5].map((stars) => (
          <Pressable
            key={stars}
            accessibilityRole="radio"
            accessibilityLabel={`${stars} out of 5 stars`}
            accessibilityState={{ checked: rating === stars, disabled: submitting }}
            disabled={submitting}
            onPress={() => setRating(stars)}
            style={styles.star}>
            <ThemedText type="subtitle">{stars <= rating ? '★' : '☆'}</ThemedText>
          </Pressable>
        ))}
      </View>
      {validated && !rating && <ThemedText type="small" accessibilityRole="alert">Choose a rating.</ThemedText>}

      <View style={[styles.row, styles.textHeader]}>
        <ThemedText type="smallBold">Review</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">{text.length}/{MAX_LENGTH}</ThemedText>
      </View>
      <TextInput
        accessibilityLabel="Review"
        editable={!submitting}
        maxLength={MAX_LENGTH}
        multiline
        style={[inputStyle, styles.review]}
        value={text}
        onChangeText={setText}
      />
      {validated && shortReview && (
        <ThemedText type="small" accessibilityRole="alert">Write at least 10 characters.</ThemedText>
      )}
      {saveError && (
        <ThemedText type="small" accessibilityRole="alert">Could not save your review. Try again.</ThemedText>
      )}

      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: submitting }}
          disabled={submitting}
          onPress={submit}
          style={[styles.button, { backgroundColor: theme.backgroundSelected }]}>
          <ThemedText type="smallBold">{submitting ? 'Posting…' : 'Post review'}</ThemedText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: submitting }}
          disabled={submitting}
          onPress={onCancel}
          style={styles.button}>
          <ThemedText type="small">Cancel</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.two },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  textHeader: { justifyContent: 'space-between' },
  input: { borderWidth: 1, borderRadius: 8, minHeight: 44, padding: Spacing.two, fontSize: 16 },
  review: { minHeight: 96, textAlignVertical: 'top' },
  star: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  button: { borderRadius: 8, minHeight: 44, justifyContent: 'center', paddingHorizontal: Spacing.three },
});
