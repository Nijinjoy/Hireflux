import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

export const STAR_COLOR = '#F5A623';

/** Compact "★ 4.8 (126)" rating label. */
export function RatingBadge({
  rating,
  count,
}: {
  rating: number;
  count?: number;
}) {
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeStar}>★</Text>
      <Text style={styles.badgeValue}>{rating.toFixed(1)}</Text>
      {count !== undefined && <Text style={styles.badgeCount}>({count})</Text>}
    </View>
  );
}

/** Row of 5 stars. Pass onChange to make it tappable. */
export function Stars({
  value,
  size = 16,
  onChange,
}: {
  value: number;
  size?: number;
  onChange?: (value: number) => void;
}) {
  return (
    <View style={styles.row} accessibilityLabel={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(n => {
        const star = (
          <Text
            style={[
              styles.star,
              { fontSize: size, lineHeight: size * 1.2 },
              n <= Math.round(value) ? styles.on : styles.off,
            ]}
          >
            ★
          </Text>
        );
        return onChange ? (
          <Pressable
            key={n}
            onPress={() => onChange(n)}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel={`${n} star${n > 1 ? 's' : ''}`}
          >
            {star}
          </Pressable>
        ) : (
          <View key={n}>{star}</View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  badgeStar: {
    fontSize: 13,
    color: STAR_COLOR,
  },
  badgeValue: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.teal900,
  },
  badgeCount: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    gap: 2,
  },
  star: {
    textAlign: 'center',
  },
  on: {
    color: STAR_COLOR,
  },
  off: {
    color: colors.border,
  },
});
