import { Pressable, Text, View } from 'react-native';

type Props = {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
};

export default function StarRating({ value, onChange, size = 24 }: Props) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable
          key={n}
          disabled={!onChange}
          onPress={() => onChange?.(n)}
        >
          <Text style={{ fontSize: size, color: '#f5c518' }}>
            {n <= value ? '★' : '☆'}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
